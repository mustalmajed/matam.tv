import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultSettings, mergeSettings, normalizeSettings } from '../src/state.js';
import worker from '../src/worker.js';

test('الهوية الافتراضية ديمو بلا معلومات حية', () => {
  assert.equal(defaultSettings.identity.name, 'مأتم تجريبي');
  assert.equal(defaultSettings.feed.url, '');
  assert.equal(defaultSettings.content.campaignUrl, '');
});

test('ضبط الهوية من مكان واحد ودمجها جزئيًا', () => {
  const s = mergeSettings(defaultSettings, { identity: { name: 'مأتم النور', instagram: '@alnoor', logoUrl: 'https://example.org/logo.svg' } });
  assert.equal(s.identity.name, 'مأتم النور');
  assert.equal(s.identity.instagram, 'alnoor');
  assert.equal(s.identity.logoUrl, 'https://example.org/logo.svg');
  assert.equal(s.identity.website, 'example.org'); // باقي الحقول ما تنمسح
});

test('شعار قديم في theme ينتقل للهوية', () => {
  const s = normalizeSettings({ theme: { logoUrl: 'https://example.org/old.svg' } });
  assert.equal(s.identity.logoUrl, 'https://example.org/old.svg');
});

test('مسارات التحكم مغلقة بلا Access في السحابي', async () => {
  for (const p of ['/remote', '/api/command', '/api/upload', '/api/media', '/api/audit']) {
    const r = await worker.fetch(new Request('https://example.org' + p), {});
    assert.equal(r.status, 401, p);
  }
  const ok = await worker.fetch(new Request('https://example.org/api/media',
    { headers: { 'cf-access-authenticated-user-email': 'admin@example.org' } }), {});
  assert.notEqual(ok.status, 401);
  const pub = await worker.fetch(new Request('https://example.org/health'), {});
  assert.equal(pub.status, 200);
});

test('هوية النسخة المنشورة من متغيرات البيئة', async () => {
  const env = { REQUIRE_ACCESS: 'false', IDENTITY_NAME: 'مأتم حقيقي', IDENTITY_WEBSITE: 'real.example.org', FEED_URL: 'https://real.example.org/feed' };
  const r = await worker.fetch(new Request('https://example.org/api/state'), env);
  const body = await r.json();
  assert.equal(body.state.settings.identity.name, 'مأتم حقيقي');
  assert.equal(body.state.settings.feed.url, 'https://real.example.org/feed');
  assert.equal(body.state.updatedBy, '');
});
