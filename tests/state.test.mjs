import assert from 'node:assert/strict';
import test from 'node:test';
import { applyCommand, clampDuaIndex, defaultState, describeState, normalizeState, slideVisible, targeted } from '../src/state.js';
const at = '2026-12-19T09:00:00.000Z';
test('normalize آمن مع مدخل فاسد وsnake_case', () => {
  assert.deepEqual(normalizeState(null), defaultState);
  const s = normalizeState({ mode: 'live', dua_index: 5, overlay_show: 1, ticker_on: 0, slide_schedule: '{"prayer":{"seconds":20}}' });
  assert.equal(s.mode, 'live'); assert.equal(s.duaIndex, 5);
  assert.equal(s.overlayShow, true); assert.equal(s.tickerOn, false);
  assert.equal(s.slideSchedule.prayer.seconds, 20);
});
test('أوضاع وعاجل وتنقل', () => {
  let s = applyCommand(defaultState, { type: 'emergency', text: ' تنبيه ' }, 'x', at);
  assert.equal(s.mode, 'emergency'); assert.equal(s.emergencyText, 'تنبيه');
  s = applyCommand(s, { type: 'clear-emergency' }, 'x', at);
  assert.equal(s.mode, 'normal');
  s = applyCommand(s, { type: 'nav', nav: 'next' }, 'x', at);
  assert.equal(s.navSeq, 1);
});
test('خطيب وقالب ودعاء وشريط وتجاوزات', () => {
  let s = applyCommand(defaultState, { type: 'speaker', name: 'الشيخ', title: 'مجلس' }, 'x', at);
  s = applyCommand(s, { type: 'overlay', show: true }, 'x', at);
  s = applyCommand(s, { type: 'dua-select', duaId: 'nudba' }, 'x', at);
  s = applyCommand(s, { type: 'dua-nav', step: 3 }, 'x', at);
  s = applyCommand(s, { type: 'dua-show', show: true }, 'x', at);
  assert.equal(s.mode, 'dua'); assert.equal(s.duaIndex, 3); assert.equal(s.overlayShow, true);
  assert.match(describeState(s), /الشيخ/);
  assert.equal(clampDuaIndex(999, 10), 9);
});
test('استهداف وجدولة شرائح', () => {
  let s = applyCommand(defaultState, { type: 'target', screen: 'hall' }, 'x', at);
  assert.equal(targeted(s, 'hall'), true); assert.equal(targeted(s, 'women'), false);
  s = applyCommand(s, { type: 'schedule', slide: 'prayer', from: '2026-12-20T00:00', to: '', seconds: 30 }, 'x', at);
  assert.equal(slideVisible(s, 'prayer', '2026-12-19T00:00:00Z'), false);
  assert.equal(slideVisible(s, 'prayer', '2026-12-21T00:00:00Z'), true);
  s = applyCommand(s, { type: 'schedule', slide: 'prayer', clear: true }, 'x', at);
  assert.equal(slideVisible(s, 'prayer', '2026-12-19T00:00:00Z'), true);
});

import { defaultSettings, mergeSettings, normalizeSettings } from '../src/state.js';
test('إعدادات: تطبيع وحماية قيم', () => {
  const s = normalizeSettings({ theme: { accent: 'red', fontScale: 9 }, tickerSpeed: 1,
    customSlides: [{ title: 'إعلان', imageUrl: 'javascript:alert(1)', duration: 9999 }],
    prayer: { offsets: { fajr: 500 } }, feed: { url: 'ftp://x' } });
  assert.equal(s.theme.accent, defaultSettings.theme.accent);
  assert.equal(s.theme.fontScale, 1.6);
  assert.equal(s.tickerSpeed, 10);
  assert.equal(s.customSlides[0].imageUrl, '');
  assert.equal(s.customSlides[0].duration, 300);
  assert.equal(s.prayer.offsets.fajr, 60);
  assert.equal(s.feed.url, defaultSettings.feed.url);
  assert.equal(normalizeSettings(null).builtinSlides.length, 5);
});
test('إعدادات: دمج جزئي وأوامر', () => {
  const merged = mergeSettings(defaultSettings, { theme: { accent: '#ff0000' }, dua: { captionSize: 70 } });
  assert.equal(merged.theme.accent, '#ff0000');
  assert.equal(merged.theme.primary, defaultSettings.theme.primary);
  assert.equal(merged.dua.captionSize, 70);
  let st = applyCommand(defaultState, { type: 'settings', settings: { tickerSpeed: 25 } }, 'x', at);
  assert.equal(st.settings.tickerSpeed, 25);
  st = applyCommand(st, { type: 'settings-reset' }, 'x', at);
  assert.equal(st.settings.tickerSpeed, defaultSettings.tickerSpeed);
  const fromRow = normalizeState({ settings_json: JSON.stringify({ tickerSpeed: 33 }) });
  assert.equal(fromRow.settings.tickerSpeed, 33);
});
