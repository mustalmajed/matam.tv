// بناء حزم VISCA لأوامر PTZ — دوال نقية قابلة للاختبار.
// المرجع: VISCA command set الشائع (Sony PTZ): 81 01 ... FF
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(v) || lo));

/** يحوّل أمرًا مطبّعًا من الطابور إلى بايتات VISCA (بدون ترويسة IP). */
export function viscaBytes(cmd) {
  const speed = clamp(cmd.speed ?? 12, 1, 24);
  switch (cmd.action) {
    case 'move': {
      const panSpeed = clamp(speed, 1, 0x18);
      const tiltSpeed = clamp(Math.ceil(speed * 0.8), 1, 0x14);
      const pan = cmd.pan < 0 ? 0x01 : cmd.pan > 0 ? 0x02 : 0x03;
      const tilt = cmd.tilt > 0 ? 0x01 : cmd.tilt < 0 ? 0x02 : 0x03;
      return Buffer.from([0x81, 0x01, 0x06, 0x01, panSpeed, tiltSpeed, pan, tilt, 0xff]);
    }
    case 'stop':
      return Buffer.from([0x81, 0x01, 0x06, 0x01, 0x01, 0x01, 0x03, 0x03, 0xff]);
    case 'zoom': {
      const p = clamp(Math.ceil(speed / 3), 0, 7);
      const code = cmd.dir > 0 ? 0x20 + p : cmd.dir < 0 ? 0x30 + p : 0x00;
      return Buffer.from([0x81, 0x01, 0x04, 0x07, code, 0xff]);
    }
    case 'focus': {
      const code = cmd.dir > 0 ? 0x02 : cmd.dir < 0 ? 0x03 : 0x00; // 02 بعيد، 03 قريب
      return Buffer.from([0x81, 0x01, 0x04, 0x08, code, 0xff]);
    }
    case 'autofocus':
      return Buffer.from([0x81, 0x01, 0x04, 0x38, 0x02, 0xff]);
    case 'preset':
      return Buffer.from([0x81, 0x01, 0x04, 0x3f, 0x02, clamp(cmd.preset - 1, 0, 11), 0xff]);
    case 'preset-set':
      return Buffer.from([0x81, 0x01, 0x04, 0x3f, 0x01, clamp(cmd.preset - 1, 0, 11), 0xff]);
    case 'home':
      return Buffer.from([0x81, 0x01, 0x06, 0x04, 0xff]);
    default:
      return null;
  }
}

/** ترويسة VISCA over IP: نوع 0x0100 + الطول + رقم تسلسلي. */
export function viscaIpPacket(payload, sequence = 1) {
  const header = Buffer.alloc(8);
  header.writeUInt16BE(0x0100, 0);
  header.writeUInt16BE(payload.length, 2);
  header.writeUInt32BE(sequence >>> 0, 4);
  return Buffer.concat([header, payload]);
}
