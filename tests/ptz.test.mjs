import assert from 'node:assert/strict';
import test from 'node:test';
import { validatePtzCommand } from '../src/state.js';
import { viscaBytes, viscaIpPacket } from '../tools/visca.mjs';

test('تحقق أوامر PTZ', () => {
  assert.equal(validatePtzCommand({ camera: 7, action: 'home' }), null);
  assert.equal(validatePtzCommand({ camera: 1, action: 'hack' }), null);
  assert.equal(validatePtzCommand({ camera: 1, action: 'move', pan: 0, tilt: 0 }), null);
  assert.equal(validatePtzCommand({ camera: 1, action: 'preset', preset: 13 }), null);
  assert.deepEqual(validatePtzCommand({ camera: 2, action: 'move', pan: 1, tilt: -1, speed: 99 }),
    { camera: 2, action: 'move', speed: 24, pan: 1, tilt: -1 });
});
test('حزم VISCA', () => {
  assert.deepEqual([...viscaBytes({ action: 'home' })], [0x81, 0x01, 0x06, 0x04, 0xff]);
  assert.deepEqual([...viscaBytes({ action: 'preset', preset: 1 })], [0x81, 0x01, 0x04, 0x3f, 0x02, 0x00, 0xff]);
  assert.deepEqual([...viscaBytes({ action: 'preset-set', preset: 12 })], [0x81, 0x01, 0x04, 0x3f, 0x01, 0x0b, 0xff]);
  const move = viscaBytes({ action: 'move', pan: -1, tilt: 1, speed: 12 });
  assert.equal(move[6], 0x01); assert.equal(move[7], 0x01);
  const pkt = viscaIpPacket(Buffer.from([0x81, 0xff]), 5);
  assert.equal(pkt.readUInt16BE(0), 0x0100);
  assert.equal(pkt.readUInt16BE(2), 2);
  assert.equal(pkt.readUInt32BE(4), 5);
});
