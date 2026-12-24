#!/usr/bin/env node
// matam-tv — وضع التشغيل المحلي على كمبيوتر البث/القاعة، بدون إنترنت.
// نفس الكود والواجهة كالسحابي. التشغيل: node local.mjs  (أو npm run local)
// الإعدادات: local.config.json (يُنشأ أول مرة مع PIN) — لا يُرفع لـGit.
import { createServer } from 'node:http';
import dgram from 'node:dgram';
import net from 'node:net';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from './src/worker.js';
import { defaultState } from './src/state.js';
import { viscaBytes, viscaIpPacket } from './tools/visca.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const configPath = join(root, 'local.config.json');
let config = { port: 8092, pin: '', cameras: [] };
if (existsSync(configPath)) config = { ...config, ...JSON.parse(readFileSync(configPath, 'utf8')) };
if (!config.pin) {
  config.pin = String(Math.floor(1000 + Math.random() * 9000));
  writeFileSync(configPath, JSON.stringify(config, null, 2));
  console.log(`أول تشغيل: رمز PIN لمركز التحكم = ${config.pin} (انحفظ في local.config.json)`);
}
const port = Number(process.env.PORT || config.port || 8092);

const dataDir = join(root, 'data');
mkdirSync(join(dataDir, 'media', 'slides'), { recursive: true });
const dataPath = join(dataDir, 'matam-tv-local.json');
let data = { state: defaultState, screens: {}, audit: [] };
if (existsSync(dataPath)) { try { data = { ...data, ...JSON.parse(readFileSync(dataPath, 'utf8')) }; } catch { /* ملف تالف: ابدأ نظيف */ } }
function persist() {
  const tmp = dataPath + '.tmp';
  writeFileSync(tmp, JSON.stringify(data, null, 2));
  renameSync(tmp, dataPath); // كتابة ذرية
}

const udp = dgram.createSocket('udp4');
let sequence = 1;
async function executePtz(cmd) {
  const cam = (config.cameras || [])[cmd.camera - 1];
  if (!cam?.ip) { console.warn(`PTZ: كاميرا ${cmd.camera} بدون IP في local.config.json — تخطي`); return; }
  const payload = viscaBytes(cmd);
  if (!payload) return;
  const protocol = cam.protocol || 'visca-ip';
  const camPort = cam.port || (protocol === 'tcp' ? 5678 : 52381);
  if (protocol === 'tcp') {
    await new Promise((resolve) => {
      const sock = net.connect(camPort, cam.ip, () => { sock.write(payload); sock.end(); resolve(); });
      sock.on('error', () => resolve());
      sock.setTimeout(1500, () => { sock.destroy(); resolve(); });
    });
  } else {
    const buf = protocol === 'visca-udp' ? payload : viscaIpPacket(payload, sequence++);
    await new Promise((resolve) => udp.send(buf, camPort, cam.ip, () => resolve()));
  }
  console.log(new Date().toISOString(), `PTZ cam${cmd.camera}`, cmd.action);
}

const store = {
  getState: () => data.state,
  setState(next, command, by) {
    data.state = next;
    data.audit.unshift({ command: command.type, detail: JSON.stringify(command).slice(0, 500), by_user: by, at: next.updatedAt });
    data.audit = data.audit.slice(0, 100);
    persist();
  },
  getScreens: () => Object.values(data.screens),
  heartbeat(id, label, at) { data.screens[id] = { screen_id: id, label, last_seen: at }; persist(); },
  getAudit: () => data.audit.slice(0, 20),
  onPtzCommand: executePtz,
  async saveMedia(key, buffer) { writeFileSync(join(dataDir, 'media', key), buffer); },
  listMedia() {
    const dir = join(dataDir, 'media', 'slides');
    if (!existsSync(dir)) return [];
    return readdirSync(dir).map((f) => ({ key: 'slides/' + f, size: statSync(join(dir, f)).size }));
  },
  deleteMedia(key) {
    const safe = key.replace(/\.\.+/g, '').replace(/^\/+/, '');
    const path = join(dataDir, 'media', safe);
    if (existsSync(path)) unlinkSync(path);
  },
  readMedia(key) {
    const safe = key.replace(/\.\.+/g, '').replace(/^\/+/, '');
    const path = join(dataDir, 'media', safe);
    if (!existsSync(path)) return null;
    const ext = safe.split('.').pop().toLowerCase();
    const type = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml' }[ext] || 'application/octet-stream';
    return { data: readFileSync(path), type };
  },
};

const env = { MODE: 'local', LOCAL_PIN: process.env.MATAM_PIN || config.pin, LOCAL_STORE: store };
createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const request = new Request(`http://localhost:${port}${req.url}`, {
    method: req.method, headers: req.headers,
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
  });
  const response = await worker.fetch(request, env);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port, '0.0.0.0', () => {
  const ips = Object.values(networkInterfaces()).flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => i.address);
  console.log('matam-tv — وضع محلي شغال ✓');
  for (const ip of ['localhost', ...ips]) {
    console.log(`  الشاشة:  http://${ip}:${port}/?screen=hall`);
    console.log(`  الأوفرلاي: http://${ip}:${port}/overlay`);
    console.log(`  التحكم:  http://${ip}:${port}/remote   (PIN: ${env.LOCAL_PIN})`);
  }
  console.log('في vMix: Web Browser على رابط الشاشة/الأوفرلاي بمقاس 1920×1080. الإيقاف: Ctrl+C');
});
