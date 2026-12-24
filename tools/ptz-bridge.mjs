#!/usr/bin/env node
// جسر PTZ المحلي — يشتغل على كمبيوتر البث (vMix) داخل شبكة المأتم.
// يسحب أوامر الكاميرات من matam-tv وينفذها VISCA على الكاميرات المحلية.
// التشغيل: node tools/ptz-bridge.mjs   (انظر docs/PTZ-CONTROLLER.md)
import dgram from 'node:dgram';
import net from 'node:net';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { viscaBytes, viscaIpPacket } from './visca.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const configPath = process.env.PTZ_BRIDGE_CONFIG || join(here, 'ptz-bridge.config.json');
if (!existsSync(configPath)) {
  console.error('انسخ tools/ptz-bridge.config.example.json إلى tools/ptz-bridge.config.json وعدّل IPs الكاميرات والتوكن.');
  process.exit(1);
}
const config = JSON.parse(readFileSync(configPath, 'utf8'));
const baseUrl = (process.env.MATAM_TV_URL || config.url || '').replace(/\/$/, '');
if (!baseUrl) { console.error('رابط matam-tv مفقود: حط url في ملف الإعدادات أو MATAM_TV_URL.'); process.exit(1); }
const token = process.env.PTZ_BRIDGE_TOKEN || config.token || '';
if (!token) { console.error('PTZ_BRIDGE_TOKEN مفقود (متغير بيئة أو token في ملف الإعدادات).'); process.exit(1); }
const pollMs = Math.max(200, config.pollMs || 500);
const cameras = config.cameras || []; // [{name, ip, port, protocol}]
let sequence = 1;
const udp = dgram.createSocket('udp4');

function sendUdp(ip, port, buf) {
  return new Promise((resolve) => udp.send(buf, port, ip, () => resolve()));
}
function sendTcp(ip, port, buf) {
  return new Promise((resolve) => {
    const sock = net.connect(port, ip, () => { sock.write(buf); sock.end(); resolve(); });
    sock.on('error', () => resolve());
    sock.setTimeout(1500, () => { sock.destroy(); resolve(); });
  });
}
async function execute(cmd) {
  const cam = cameras[cmd.camera - 1];
  if (!cam?.ip) { console.warn(`كاميرا ${cmd.camera} غير معرفة في الإعدادات — تخطي`); return; }
  const payload = viscaBytes(cmd);
  if (!payload) return;
  const protocol = cam.protocol || 'visca-ip'; // visca-ip | visca-udp | tcp
  const port = cam.port || (protocol === 'tcp' ? 5678 : 52381);
  if (protocol === 'tcp') await sendTcp(cam.ip, port, payload);
  else if (protocol === 'visca-udp') await sendUdp(cam.ip, port, payload);
  else await sendUdp(cam.ip, port, viscaIpPacket(payload, sequence++));
  console.log(new Date().toISOString(), `cam${cmd.camera}`, cmd.action, JSON.stringify(cmd));
}
async function poll() {
  try {
    const r = await fetch(`${baseUrl}/api/ptz/queue`, { headers: { 'x-bridge-token': token } });
    if (!r.ok) { console.warn('queue HTTP', r.status, await r.text().catch(() => '')); return; }
    const { commands } = await r.json();
    for (const cmd of commands || []) await execute(cmd);
    if (commands?.length) {
      await fetch(`${baseUrl}/api/ptz/ack`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-bridge-token': token },
        body: JSON.stringify({ ids: commands.map((c) => c.id) }),
      });
    }
  } catch (e) { console.warn('poll error', e.message); }
}
console.log(`ptz-bridge: ${baseUrl} — ${cameras.filter((c) => c.ip).length} كاميرا معرفة، سحب كل ${pollMs}ms`);
setInterval(poll, pollMs);
poll();
