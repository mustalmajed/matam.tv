// حالة شاشة المأتم الموحدة — منطق نقي بلا تخزين.
// التخزين في worker.js: Cloudflare D1 عند الربط، وذاكرة مؤقتة محليًا عند غيابه.
export const MODES = ['normal', 'live', 'dua', 'emergency', 'off'];
export const MODE_LABELS = { normal: 'عرض عادي', live: 'بث مباشر', dua: 'دعاء', emergency: 'إعلان عاجل', off: 'إيقاف (شاشة سوداء)' };
export const SLIDES = [
  { id: 'occasion', label: 'المناسبة واليوم' },
  { id: 'prayer', label: 'أوقات الصلاة' },
  { id: 'donate', label: 'ساهم في الوقف' },
  { id: 'partner', label: 'شريك اليوم' },
  { id: 'message', label: 'رسالة اليوم' },
];

export const defaultSettings = {
  builtinSlides: SLIDES.map((x) => ({ id: x.id, enabled: true, duration: 14 })),
  customSlides: [], // {id,title,imageUrl,r2Key,enabled,duration,from,to,group}
  news: [], // {id,title,text,imageUrl,r2Key,enabled,expires,showAs:slide|ticker|both,duration}
  slideDurationDefault: 14,
  tickerSpeed: 40,
  // الهوية كلها من مكان واحد: تُضبط من مركز التحكم (تبويب الهوية والمظهر)
  // وتنعكس على الشاشة والأوفرلاي والريموت. القيم هنا ديمو فقط.
  identity: { name: 'مأتم تجريبي', logoUrl: '', website: 'example.org', instagram: 'example', slogan: 'شعار المأتم هنا', donateUrl: '', calendarUrl: '' },
  theme: { primary: '#1b4b49', accent: '#d6a62a', background: '#0d2b29', fontScale: 1, bgImage: '' },
  content: { campaignTitle: 'ساهم في الوقف', campaignGoal: '', campaignUrl: '', qrLink: '', speakerDefault: '', majlisDefault: '' },
  prayer: { show: true, countdown: true, offsets: { fajr: 0, sunrise: 0, dhuhr: 0, maghrib: 0 } },
  dua: { defaultDua: 'kumayl', captionSize: 54, captionPosition: 'bottom', showDefault: false },
  feed: { url: '', refreshSeconds: 300 }, // فارغ = وضع الديمو بلا بيانات حية
  screensMeta: {}, // {screenId:{label,group}}
  ptz: { cameras: ['كاميرا 1','كاميرا 2','كاميرا 3','كاميرا 4','كاميرا 5','كاميرا 6'], liveCamera: 0, speed: 12 },
};
const num = (v, d, lo, hi) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const color = (v, d) => (/^#[0-9a-fA-F]{6}$/.test(v || '') ? v : d);
const urlOr = (v, d, max = 500) => { const t = clean(v, max); return !t || /^(https?:\/\/|\/)/.test(t) ? t : d; };
export function normalizeSettings(input) {
  const d = structuredClone(defaultSettings);
  if (!input || typeof input !== 'object') return d;
  const i = input;
  if (Array.isArray(i.builtinSlides)) {
    const seen = new Set(); const list = [];
    for (const b of i.builtinSlides) {
      if (!SLIDES.some((x) => x.id === b?.id) || seen.has(b.id)) continue;
      seen.add(b.id);
      list.push({ id: b.id, enabled: b.enabled !== false, duration: Math.round(num(b.duration, 14, 3, 300)) });
    }
    for (const x of SLIDES) if (!seen.has(x.id)) list.push({ id: x.id, enabled: true, duration: 14 });
    d.builtinSlides = list;
  }
  if (Array.isArray(i.customSlides)) {
    d.customSlides = i.customSlides.slice(0, 60).map((c, idx) => ({
      id: clean(c?.id, 60).replace(/[^a-zA-Z0-9_-]/g, '') || 'custom-' + (idx + 1),
      title: clean(c?.title, 160), imageUrl: urlOr(c?.imageUrl, ''), r2Key: clean(c?.r2Key, 200),
      enabled: c?.enabled !== false, duration: Math.round(num(c?.duration, 14, 3, 300)),
      from: clean(c?.from, 40), to: clean(c?.to, 40), group: clean(c?.group, 40),
    })).filter((c) => c.title || c.imageUrl || c.r2Key);
  }
  if (Array.isArray(i.news)) {
    d.news = i.news.slice(0, 60).map((n, idx) => ({
      id: clean(n?.id, 60).replace(/[^a-zA-Z0-9_-]/g, '') || 'news-' + (idx + 1),
      title: clean(n?.title, 160), text: clean(n?.text, 600),
      imageUrl: urlOr(n?.imageUrl, ''), r2Key: clean(n?.r2Key, 200),
      enabled: n?.enabled !== false, expires: clean(n?.expires, 40),
      showAs: ['slide', 'ticker', 'both'].includes(n?.showAs) ? n.showAs : 'both',
      duration: Math.round(num(n?.duration, 14, 3, 300)),
    })).filter((n) => n.title || n.text);
  }
  d.slideDurationDefault = Math.round(num(i.slideDurationDefault, d.slideDurationDefault, 3, 300));
  d.tickerSpeed = Math.round(num(i.tickerSpeed, d.tickerSpeed, 10, 180));
  if (i.theme && typeof i.theme === 'object') {
    d.theme.primary = color(i.theme.primary, d.theme.primary);
    d.theme.accent = color(i.theme.accent, d.theme.accent);
    d.theme.background = color(i.theme.background, d.theme.background);
    d.theme.fontScale = num(i.theme.fontScale, 1, 0.7, 1.6);
    d.theme.bgImage = urlOr(i.theme.bgImage, '');
  }
  if (i.identity && typeof i.identity === 'object') {
    d.identity.name = clean(i.identity.name, 120) || d.identity.name;
    d.identity.logoUrl = urlOr(i.identity.logoUrl, '');
    d.identity.website = clean(i.identity.website, 200);
    d.identity.instagram = clean(i.identity.instagram, 80).replace(/^@/, '');
    d.identity.slogan = clean(i.identity.slogan, 200);
    d.identity.donateUrl = clean(i.identity.donateUrl, 200);
    d.identity.calendarUrl = clean(i.identity.calendarUrl, 200);
  }
  if (!d.identity.logoUrl && i.theme?.logoUrl) d.identity.logoUrl = urlOr(i.theme.logoUrl, ''); // توافق مع إعدادات قديمة
  if (i.content && typeof i.content === 'object') {
    d.content.campaignTitle = clean(i.content.campaignTitle, 120) || d.content.campaignTitle;
    d.content.campaignGoal = clean(i.content.campaignGoal, 120);
    d.content.campaignUrl = clean(i.content.campaignUrl, 200);
    d.content.qrLink = urlOr(i.content.qrLink, '');
    d.content.speakerDefault = clean(i.content.speakerDefault, 120);
    d.content.majlisDefault = clean(i.content.majlisDefault, 160);
  }
  if (i.prayer && typeof i.prayer === 'object') {
    d.prayer.show = i.prayer.show !== false;
    d.prayer.countdown = i.prayer.countdown !== false;
    for (const k of ['fajr', 'sunrise', 'dhuhr', 'maghrib'])
      d.prayer.offsets[k] = Math.round(num(i.prayer.offsets?.[k], 0, -60, 60));
  }
  if (i.dua && typeof i.dua === 'object') {
    d.dua.defaultDua = clean(i.dua.defaultDua, 60) || 'kumayl';
    d.dua.captionSize = Math.round(num(i.dua.captionSize, 54, 28, 96));
    d.dua.captionPosition = i.dua.captionPosition === 'top' ? 'top' : 'bottom';
    d.dua.showDefault = i.dua.showDefault === true;
  }
  if (i.feed && typeof i.feed === 'object') {
    d.feed.url = urlOr(i.feed.url, '');
    d.feed.refreshSeconds = Math.round(num(i.feed.refreshSeconds, 300, 30, 86400));
  }
  if (i.screensMeta && typeof i.screensMeta === 'object') {
    for (const [k, v] of Object.entries(i.screensMeta).slice(0, 50)) {
      const id = clean(k, 40).replace(/[^a-zA-Z0-9_-]/g, '');
      if (id) d.screensMeta[id] = { label: clean(v?.label, 60), group: clean(v?.group, 40) };
    }
  }
  if (i.ptz && typeof i.ptz === 'object') {
    if (Array.isArray(i.ptz.cameras))
      d.ptz.cameras = d.ptz.cameras.map((def, idx) => clean(i.ptz.cameras[idx], 60) || def);
    d.ptz.liveCamera = Math.round(num(i.ptz.liveCamera, 0, 0, 6));
    d.ptz.speed = Math.round(num(i.ptz.speed, 12, 1, 24));
  }
  return d;
}
export const PTZ_ACTIONS = ['move', 'stop', 'zoom', 'focus', 'preset', 'preset-set', 'home', 'autofocus'];
/** تحقق أمر كاميرا قبل دخوله الطابور. يرجع أمرًا مطبّعًا أو null. */
export function validatePtzCommand(cmd) {
  if (!cmd || !PTZ_ACTIONS.includes(cmd.action)) return null;
  const camera = Math.floor(cmd.camera);
  if (!(camera >= 1 && camera <= 6)) return null;
  const out = { camera, action: cmd.action, speed: Math.round(num(cmd.speed, 12, 1, 24)) };
  if (cmd.action === 'move') {
    out.pan = [-1, 0, 1].includes(cmd.pan) ? cmd.pan : 0;
    out.tilt = [-1, 0, 1].includes(cmd.tilt) ? cmd.tilt : 0;
    if (!out.pan && !out.tilt) return null;
  }
  if (cmd.action === 'zoom' || cmd.action === 'focus') {
    out.dir = [-1, 0, 1].includes(cmd.dir) ? cmd.dir : 0;
  }
  if (cmd.action === 'preset' || cmd.action === 'preset-set') {
    const p = Math.floor(cmd.preset);
    if (!(p >= 1 && p <= 12)) return null;
    out.preset = p;
  }
  return out;
}
/** دمج جزئي آمن: أقسام معروفة فقط، والنتيجة تمر بالتطبيع الكامل. */
export function mergeSettings(current, patch) {
  const base = normalizeSettings(current);
  if (!patch || typeof patch !== 'object') return base;
  const next = { ...base };
  for (const k of ['builtinSlides', 'customSlides', 'news', 'slideDurationDefault', 'tickerSpeed', 'screensMeta'])
    if (patch[k] !== undefined) next[k] = patch[k];
  for (const k of ['identity', 'theme', 'content', 'prayer', 'dua', 'feed', 'ptz'])
    if (patch[k] && typeof patch[k] === 'object') next[k] = { ...base[k], ...patch[k],
      ...(k === 'prayer' && patch.prayer.offsets ? { offsets: { ...base.prayer.offsets, ...patch.prayer.offsets } } : {}) };
  return normalizeSettings(next);
}

export const defaultState = {
  mode: 'normal', targetScreen: '', emergencyText: '', pinnedSlide: '',
  nav: null, navSeq: 0, speakerName: '', majlisTitle: '', overlayShow: false,
  duaId: 'kumayl', duaIndex: 0, duaShow: false,
  tickerCustom: '', tickerOn: true,
  overrideOccasion: '', overridePartner: '', overrideMessage: '',
  slideSchedule: {}, settings: structuredClone(defaultSettings), updatedBy: '', updatedAt: '',
};
const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const bool = (v, d) => (v === undefined || v === null ? d : v === true || v === 1 || v === '1');
export function normalizeState(row) {
  if (!row || typeof row !== 'object') return { ...defaultState };
  const r = row; const seq = Number(r.navSeq ?? r.nav_seq); const duaIdx = Number(r.duaIndex ?? r.dua_index);
  let schedule = r.slideSchedule ?? r.slide_schedule ?? {};
  let settings = r.settings ?? r.settings_json ?? null;
  if (typeof settings === 'string') { try { settings = JSON.parse(settings); } catch { settings = null; } }
  if (typeof schedule === 'string') { try { schedule = JSON.parse(schedule); } catch { schedule = {}; } }
  return {
    mode: MODES.includes(r.mode) ? r.mode : 'normal',
    targetScreen: clean(r.targetScreen ?? r.target_screen, 40),
    emergencyText: clean(r.emergencyText ?? r.emergency_text, 280),
    pinnedSlide: clean(r.pinnedSlide ?? r.pinned_slide, 120),
    nav: ['next','prev','pause','resume'].includes(r.nav) ? r.nav : null,
    navSeq: Number.isFinite(seq) && seq > 0 ? Math.floor(seq) : 0,
    speakerName: clean(r.speakerName ?? r.speaker_name, 120),
    majlisTitle: clean(r.majlisTitle ?? r.majlis_title, 160),
    overlayShow: bool(r.overlayShow ?? r.overlay_show, false),
    duaId: clean(r.duaId ?? r.dua_id, 60) || 'kumayl',
    duaIndex: Number.isFinite(duaIdx) && duaIdx > 0 ? Math.floor(duaIdx) : 0,
    duaShow: bool(r.duaShow ?? r.dua_show, false),
    tickerCustom: clean(r.tickerCustom ?? r.ticker_custom, 1200),
    tickerOn: bool(r.tickerOn ?? r.ticker_on, true),
    overrideOccasion: clean(r.overrideOccasion ?? r.override_occasion, 280),
    overridePartner: clean(r.overridePartner ?? r.override_partner, 160),
    overrideMessage: clean(r.overrideMessage ?? r.override_message, 280),
    slideSchedule: schedule && typeof schedule === 'object' ? schedule : {},
    settings: normalizeSettings(settings),
    updatedBy: clean(r.updatedBy ?? r.updated_by, 120),
    updatedAt: clean(r.updatedAt ?? r.updated_at, 40),
  };
}
export function applyCommand(state, cmd, by, at) {
  const base = { ...state, updatedBy: by, updatedAt: at };
  switch (cmd?.type) {
    case 'mode': return MODES.includes(cmd.mode) ? { ...base, mode: cmd.mode } : base;
    case 'emergency': { const t = clean(cmd.text, 280); return t ? { ...base, mode: 'emergency', emergencyText: t } : base; }
    case 'clear-emergency': return { ...base, mode: state.mode === 'emergency' ? 'normal' : state.mode, emergencyText: '' };
    case 'pin': return { ...base, pinnedSlide: clean(cmd.slide, 120) };
    case 'unpin': return { ...base, pinnedSlide: '' };
    case 'nav': return ['next','prev','pause','resume'].includes(cmd.nav) ? { ...base, nav: cmd.nav, navSeq: state.navSeq + 1 } : base;
    case 'target': return { ...base, targetScreen: clean(cmd.screen, 40) };
    case 'speaker': return { ...base, speakerName: clean(cmd.name, 120), majlisTitle: clean(cmd.title, 160) };
    case 'overlay': return { ...base, overlayShow: !!cmd.show };
    case 'dua-select': return { ...base, duaId: clean(cmd.duaId, 60) || state.duaId, duaIndex: 0 };
    case 'dua-nav': return { ...base, duaIndex: Math.max(0, state.duaIndex + Math.trunc(cmd.step || 0)) };
    case 'dua-goto': return { ...base, duaIndex: Math.max(0, Math.floor(cmd.index) || 0) };
    case 'dua-show': return { ...base, duaShow: !!cmd.show, mode: cmd.show ? 'dua' : state.mode };
    case 'ticker': return { ...base, tickerCustom: clean(cmd.lines, 1200), tickerOn: cmd.on !== false };
    case 'overrides': return { ...base, overrideOccasion: clean(cmd.occasion, 280), overridePartner: clean(cmd.partner, 160), overrideMessage: clean(cmd.message, 280) };
    case 'schedule': {
      const id = clean(cmd.slide, 120); if (!id) return base;
      const next = { ...state.slideSchedule };
      if (cmd.clear) delete next[id];
      else next[id] = { from: clean(cmd.from, 40), to: clean(cmd.to, 40), seconds: Math.min(300, Math.max(3, Math.floor(cmd.seconds) || 14)) };
      return { ...base, slideSchedule: next };
    }
    case 'settings': return { ...base, settings: mergeSettings(state.settings, cmd.settings) };
    case 'settings-replace': return { ...base, settings: normalizeSettings(cmd.settings) };
    case 'settings-reset': return { ...base, settings: structuredClone(defaultSettings) };
    default: return base;
  }
}
export const targeted = (state, screenId) => !state.targetScreen || state.targetScreen === screenId;
export const clampDuaIndex = (i, n) => (n <= 0 ? 0 : Math.min(Math.max(0, Math.floor(i) || 0), n - 1));
export const customTickerLines = (state) => state.tickerCustom.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 20);
/** هل الشريحة داخل نافذة جدولتها الآن؟ بلا جدولة = دائمًا. */
export function slideVisible(state, slideId, nowIso) {
  const s = state.slideSchedule?.[slideId]; if (!s) return true;
  if (s.from && nowIso < s.from) return false;
  if (s.to && nowIso > s.to) return false;
  return true;
}
export function describeState(state) {
  const p = [MODE_LABELS[state.mode]];
  if (state.mode === 'emergency' && state.emergencyText) p.push(state.emergencyText);
  if (state.speakerName) p.push(state.speakerName);
  if (state.pinnedSlide) p.push('مثبّتة: ' + state.pinnedSlide);
  if (state.targetScreen) p.push('الشاشة: ' + state.targetScreen);
  return p.join(' — ');
}
