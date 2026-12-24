// matam-tv: شاشة المأتم الموحدة على Cloudflare Workers.
// الحالة في D1 (ربط SCREEN_DB) عند توفره، وذاكرة مؤقتة عند غيابه حتى يشتغل محليًا.
// حماية مسارات التحكم في الإنتاج: Cloudflare Access أمامها، والـWorker نفسه
// يرفض أي طلب بلا ترويسة Access (fail-closed). للتجربة المحلية بلا Access
// اضبط REQUIRE_ACCESS=false صراحة في متغيرات البيئة — لا في الإنتاج.
import { applyCommand, clampDuaIndex, defaultState, describeState, normalizeState, validatePtzCommand } from './state.js';
import { screenPage, overlayPage } from './pages.js';
import { remotePage } from './control-page.js';
import duas from './duas.json' with { type: 'json' };

let memoryState = { ...defaultState };
let memoryScreens = new Map();
let memoryAudit = [];
let memoryPtzQueue = [];
let memoryBridgeSeen = '';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const html = (body) => new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });

function duaView(state) {
  const dua = duas.find((d) => d.id === state.duaId) ?? duas[0];
  const index = clampDuaIndex(state.duaIndex, dua.lines.length);
  return { duaName: dua.name, duaIndex: index, duaTotal: dua.lines.length, duaLine: dua.lines[index] ?? '' };
}
const COLS = 'mode,target_screen,emergency_text,pinned_slide,nav,nav_seq,speaker_name,majlis_title,overlay_show,dua_id,dua_index,dua_show,ticker_custom,ticker_on,override_occasion,override_partner,override_message,slide_schedule,settings_json,updated_by,updated_at';

const PROTECTED = ['/remote', '/settings', '/api/command', '/api/upload', '/api/media', '/api/audit'];
/** هوية/تغذية افتراضية من متغيرات البيئة لنسخة منشورة، ما لم تُضبط من مركز التحكم. */
function applyEnvDefaults(state, env) {
  const s = state.settings;
  if (env?.IDENTITY_NAME && s.identity.name === 'مأتم تجريبي') {
    s.identity = { name: env.IDENTITY_NAME, logoUrl: env.IDENTITY_LOGO_URL || s.identity.logoUrl,
      website: env.IDENTITY_WEBSITE || '', instagram: (env.IDENTITY_INSTAGRAM || '').replace(/^@/, ''),
      slogan: env.IDENTITY_SLOGAN || '', donateUrl: env.IDENTITY_DONATE_URL || '', calendarUrl: env.IDENTITY_CALENDAR_URL || '' };
  }
  if (!s.feed.url && env?.FEED_URL) s.feed.url = env.FEED_URL;
  return state;
}
async function readState(env) {
  if (env?.LOCAL_STORE) return { state: applyEnvDefaults(normalizeState(env.LOCAL_STORE.getState()), env), configured: true };
  if (!env?.SCREEN_DB) return { state: applyEnvDefaults(structuredClone(memoryState), env), configured: false };
  try {
    let row;
    try { row = await env.SCREEN_DB.prepare(`SELECT ${COLS} FROM screen_state WHERE id=1`).first(); }
    catch { row = await env.SCREEN_DB.prepare(`SELECT ${COLS.replace(',settings_json','')} FROM screen_state WHERE id=1`).first(); }
    return { state: applyEnvDefaults(normalizeState(row), env), configured: true };
  } catch { return { state: applyEnvDefaults(structuredClone(memoryState), env), configured: false }; }
}
async function writeState(env, next, command, by) {
  if (env?.LOCAL_STORE) { env.LOCAL_STORE.setState(next, command, by); return true; }
  if (!env?.SCREEN_DB) {
    memoryState = next;
    memoryAudit.unshift({ command: command.type, detail: JSON.stringify(command), by_user: by, at: next.updatedAt });
    memoryAudit = memoryAudit.slice(0, 50);
    return false;
  }
  try { await writeBatch(env, next, command, by, true); }
  catch { await writeBatch(env, next, command, by, false); }
  return true;
}
async function writeBatch(env, next, command, by, withSettings) {
  const cols = withSettings ? COLS : COLS.replace(',settings_json', '');
  const vals = [next.mode, next.targetScreen, next.emergencyText, next.pinnedSlide, next.nav, next.navSeq,
    next.speakerName, next.majlisTitle, next.overlayShow ? 1 : 0, next.duaId, next.duaIndex,
    next.duaShow ? 1 : 0, next.tickerCustom, next.tickerOn ? 1 : 0, next.overrideOccasion,
    next.overridePartner, next.overrideMessage, JSON.stringify(next.slideSchedule),
    ...(withSettings ? [JSON.stringify(next.settings)] : []), next.updatedBy, next.updatedAt];
  await env.SCREEN_DB.batch([
    env.SCREEN_DB.prepare(`INSERT INTO screen_state (id,${cols}) VALUES (1,${cols.split(',').map(() => '?').join(',')})
      ON CONFLICT(id) DO UPDATE SET ${cols.split(',').map((c) => `${c}=excluded.${c}`).join(',')}`).bind(...vals),
    env.SCREEN_DB.prepare('INSERT INTO screen_audit (command,detail,by_user,at) VALUES (?,?,?,?)')
      .bind(command.type, JSON.stringify(command).slice(0, 4000), by, next.updatedAt),
  ]);
}
async function readScreens(env) {
  if (env?.LOCAL_STORE) return env.LOCAL_STORE.getScreens();
  if (!env?.SCREEN_DB) return [...memoryScreens.values()];
  try {
    const { results } = await env.SCREEN_DB.prepare('SELECT screen_id,label,last_seen FROM screen_screens ORDER BY last_seen DESC').all();
    return results ?? [];
  } catch { return []; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (!env?.LOCAL_PIN && env?.REQUIRE_ACCESS !== 'false' && PROTECTED.includes(path)
        && !request.headers.get('cf-access-authenticated-user-email') && !request.headers.get('cf-access-jwt-assertion')) {
      return path === '/remote' || path === '/settings'
        ? new Response('الدخول عبر Cloudflare Access مطلوب', { status: 401 })
        : json({ ok: false, error: 'unauthorized' }, 401);
    }
    if (env?.LOCAL_PIN && PROTECTED.includes(path)) {
      const cookie = request.headers.get('cookie') || '';
      const ok = cookie.includes('matam_pin=' + env.LOCAL_PIN) || request.headers.get('x-pin') === env.LOCAL_PIN;
      if (!ok) {
        if (request.method === 'POST' && path === '/remote') {
          const form = await request.formData().catch(() => null);
          if (form?.get('pin') === env.LOCAL_PIN)
            return new Response(null, { status: 302, headers: { location: '/remote', 'set-cookie': `matam_pin=${env.LOCAL_PIN}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000` } });
        }
        if (path === '/remote')
          return html('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>دخول مركز التحكم</title><style>body{font-family:system-ui;background:#0f2422;color:#fff;display:grid;place-items:center;height:100vh;margin:0}form{background:#173633;padding:28px;border-radius:18px;text-align:center}input{font-size:28px;text-align:center;padding:12px;border-radius:12px;border:1px solid #2a5550;background:#0d2b29;color:#fff;width:200px}button{display:block;width:100%;margin-top:14px;padding:14px;font-size:18px;font-weight:700;border:0;border-radius:12px;background:#d6a62a;cursor:pointer}</style></head><body><form method="POST"><h2>مركز تحكم شاشة المأتم — محلي</h2><p>أدخل رمز PIN</p><input name="pin" inputmode="numeric" autocomplete="one-time-code" autofocus><button>دخول</button></form></body></html>');
        return json({ ok: false, error: 'PIN مطلوب' }, 401);
      }
    }
    if (path === '/' ) return html(screenPage);
    if (path === '/overlay') return html(overlayPage);
    if (path === '/remote') return html(remotePage);
    if (path === '/settings') return Response.redirect(new URL('/remote#settings', url).toString(), 302);
    if (path === '/api/upload' && request.method === 'POST') {
      if (!env?.SCREEN_MEDIA && !env?.LOCAL_STORE) return json({ ok: false, error: 'R2 غير مربوط' }, 501);
      const form = await request.formData().catch(() => null);
      const file = form?.get('file');
      if (!file || typeof file === 'string') return json({ ok: false, error: 'لا ملف' }, 400);
      if (file.size > 15 * 1024 * 1024) return json({ ok: false, error: 'الملف أكبر من 15MB' }, 413);
      if (!/^image\//.test(file.type || '')) return json({ ok: false, error: 'صور فقط' }, 415);
      const ext = (file.name.split('.').pop() || 'img').replace(/[^a-zA-Z0-9]/g, '').slice(0, 8) || 'img';
      const key = `slides/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      if (env?.LOCAL_STORE) await env.LOCAL_STORE.saveMedia(key, Buffer.from(await file.arrayBuffer()), file.type);
      else await env.SCREEN_MEDIA.put(key, file.stream(), { httpMetadata: { contentType: file.type } });
      return json({ ok: true, key, url: '/media/' + key });
    }
    if (path === '/api/media' && request.method === 'GET') {
      if (env?.LOCAL_STORE) return json({ ok: true, items: env.LOCAL_STORE.listMedia() });
      if (!env?.SCREEN_MEDIA) return json({ ok: false, error: 'R2 غير مربوط' }, 501);
      const listed = await env.SCREEN_MEDIA.list({ limit: 200 });
      return json({ ok: true, items: (listed.objects || []).map((o) => ({ key: o.key, size: o.size, uploaded: o.uploaded })) });
    }
    if (path === '/api/media' && request.method === 'DELETE') {
      const key = url.searchParams.get('key') || '';
      if (!key || key.includes('..')) return json({ ok: false, error: 'مفتاح غير صالح' }, 400);
      if (env?.LOCAL_STORE) { env.LOCAL_STORE.deleteMedia(key); return json({ ok: true }); }
      if (!env?.SCREEN_MEDIA) return json({ ok: false, error: 'R2 غير مربوط' }, 501);
      await env.SCREEN_MEDIA.delete(key);
      return json({ ok: true });
    }
    if (path.startsWith('/media/') && request.method === 'GET') {
      if (env?.LOCAL_STORE) {
        const m = env.LOCAL_STORE.readMedia(decodeURIComponent(path.slice(7)));
        if (!m) return new Response('not found', { status: 404 });
        return new Response(m.data, { headers: { 'content-type': m.type, 'cache-control': 'public, max-age=86400' } });
      }
      if (!env?.SCREEN_MEDIA) return new Response('not found', { status: 404 });
      const obj = await env.SCREEN_MEDIA.get(decodeURIComponent(path.slice(7)));
      if (!obj) return new Response('not found', { status: 404 });
      return new Response(obj.body, { headers: { 'content-type': obj.httpMetadata?.contentType || 'application/octet-stream', 'cache-control': 'public, max-age=86400' } });
    }
    if (path === '/api/duas') return json({ duas: duas.map((d) => ({ id: d.id, name: d.name, lines: d.lines.length })) });
    if (path === '/api/state' && request.method === 'GET') {
      const { state, configured } = await readState(env);
      const screens = await readScreens(env);
      const bridge = screens.find((x) => x.screen_id === 'ptz-bridge');
      let pending = memoryPtzQueue.filter((q) => !q.acked_at).length;
      if (env?.SCREEN_DB) { try { const r = await env.SCREEN_DB.prepare('SELECT COUNT(*) AS n FROM ptz_queue WHERE acked_at IS NULL').first(); pending = r?.n ?? 0; } catch { pending = 0; } }
      return json({ version: 1, mode: env?.MODE || 'cloud', configured, description: describeState(state), state: { ...state, updatedBy: '', ...duaView(state) }, screens,
        ptz: { bridgeLastSeen: bridge?.last_seen || memoryBridgeSeen || '', queuePending: pending, bridgeConfigured: !!env?.PTZ_BRIDGE_TOKEN } });
    }
    if (path === '/api/command' && request.method === 'POST') {
      const command = await request.json().catch(() => null);
      if (!command?.type) return json({ ok: false, error: 'bad command' }, 400);
      const by = request.headers.get('cf-access-authenticated-user-email') || 'remote';
      const { state } = await readState(env);
      let ptzQueued = null;
      if (command.type === 'ptz') {
        const valid = validatePtzCommand(command);
        if (!valid) return json({ ok: false, error: 'أمر كاميرا غير صالح' }, 400);
        const live = state.settings?.ptz?.liveCamera || 0;
        if (live && live === valid.camera && valid.action !== 'stop' && command.override !== true)
          return json({ ok: false, error: 'الكاميرا على الهواء — فعّل التجاوز أولًا', liveCamera: live }, 409);
        ptzQueued = valid;
      }
      const next = applyCommand(state, command, by, new Date().toISOString());
      const configured = await writeState(env, next, command, by);
      if (ptzQueued) {
        const at = new Date().toISOString();
        if (env?.LOCAL_STORE) { await env.LOCAL_STORE.onPtzCommand(ptzQueued); }
        else if (env?.SCREEN_DB) {
          try { await env.SCREEN_DB.prepare('INSERT INTO ptz_queue (camera,action,params,created_at) VALUES (?,?,?,?)')
            .bind(ptzQueued.camera, ptzQueued.action, JSON.stringify(ptzQueued), at).run(); }
          catch { return json({ ok: false, error: 'طابور PTZ غير جاهز في القاعدة' }, 503); }
        } else memoryPtzQueue.push({ id: memoryPtzQueue.length + 1, ...ptzQueued, created_at: at, acked_at: null });
      }
      return json({ ok: true, configured, ptzQueued, description: describeState(next), state: { ...next, ...duaView(next) } });
    }
    if (path === '/api/heartbeat' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const screen = String(body.screen || 'hall').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'hall';
      const label = String(body.label || screen).slice(0, 60);
      const at = new Date().toISOString();
      if (env?.LOCAL_STORE) env.LOCAL_STORE.heartbeat(screen, label, at);
      else if (env?.SCREEN_DB) {
        try {
          await env.SCREEN_DB.prepare(`INSERT INTO screen_screens (screen_id,label,last_seen) VALUES (?,?,?)
            ON CONFLICT(screen_id) DO UPDATE SET label=excluded.label,last_seen=excluded.last_seen`).bind(screen, label, at).run();
        } catch { /* نبض فاشل لا يكسر الشاشة */ }
      } else memoryScreens.set(screen, { screen_id: screen, label, last_seen: at });
      return json({ ok: true, screen, at });
    }
    if (path === '/api/audit' && request.method === 'GET') {
      if (env?.LOCAL_STORE) return json({ items: env.LOCAL_STORE.getAudit() });
      if (!env?.SCREEN_DB) return json({ items: memoryAudit.slice(0, 20) });
      try {
        const { results } = await env.SCREEN_DB.prepare('SELECT command,detail,by_user,at FROM screen_audit ORDER BY id DESC LIMIT 20').all();
        return json({ items: results ?? [] });
      } catch { return json({ items: [] }); }
    }
    if (path === '/api/ptz/queue' && request.method === 'GET') {
      if (!env?.PTZ_BRIDGE_TOKEN) return json({ ok: false, error: 'PTZ_BRIDGE_TOKEN غير مضبوط في الـWorker' }, 503);
      if (request.headers.get('x-bridge-token') !== env.PTZ_BRIDGE_TOKEN) return json({ ok: false, error: 'unauthorized' }, 401);
      const at = new Date().toISOString(); memoryBridgeSeen = at;
      if (env?.SCREEN_DB) {
        try {
          await env.SCREEN_DB.prepare(`INSERT INTO screen_screens (screen_id,label,last_seen) VALUES ('ptz-bridge','جسر PTZ',?)
            ON CONFLICT(screen_id) DO UPDATE SET last_seen=excluded.last_seen`).bind(at).run();
          const { results } = await env.SCREEN_DB.prepare(
            'SELECT id,camera,action,params,created_at FROM ptz_queue WHERE acked_at IS NULL ORDER BY id LIMIT 50').all();
          return json({ ok: true, commands: (results ?? []).map((r) => ({ id: r.id, ...JSON.parse(r.params), created_at: r.created_at })) });
        } catch { return json({ ok: false, error: 'queue unavailable' }, 503); }
      }
      return json({ ok: true, commands: memoryPtzQueue.filter((q) => !q.acked_at) });
    }
    if (path === '/api/ptz/ack' && request.method === 'POST') {
      if (!env?.PTZ_BRIDGE_TOKEN) return json({ ok: false, error: 'PTZ_BRIDGE_TOKEN غير مضبوط' }, 503);
      if (request.headers.get('x-bridge-token') !== env.PTZ_BRIDGE_TOKEN) return json({ ok: false, error: 'unauthorized' }, 401);
      const body = await request.json().catch(() => ({}));
      const ids = (Array.isArray(body.ids) ? body.ids : []).map(Number).filter((n) => n > 0).slice(0, 100);
      const at = new Date().toISOString();
      if (env?.SCREEN_DB && ids.length) {
        try { await env.SCREEN_DB.batch(ids.map((id) =>
          env.SCREEN_DB.prepare('UPDATE ptz_queue SET acked_at=? WHERE id=?').bind(at, id))); } catch { /* ignore */ }
      } else memoryPtzQueue.forEach((q) => { if (ids.includes(q.id)) q.acked_at = at; });
      return json({ ok: true, acked: ids.length });
    }
    if (path === '/health') return json({ ok: true, app: 'matam-tv', mode: env?.MODE || 'cloud' });
    return new Response('not found', { status: 404 });
  },
};
