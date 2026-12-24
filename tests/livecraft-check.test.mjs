import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { makeVerifiedCopy, parseArgs, validateProject } from '../tools/livecraft/check-import.mjs';

const script = join(dirname(fileURLToPath(import.meta.url)), '..', 'tools', 'livecraft', 'check-import.mjs');

function tempProject(name = 'نسخة-المشروع.vmix', content = '<vmix>تجربة</vmix>') {
  const dir = mkdtempSync(join(tmpdir(), 'matam-tv-test-'));
  const path = join(dir, name);
  writeFileSync(path, content);
  return path;
}

test('parseArgs يقرأ المشروع والخيارات', () => {
  assert.deepEqual(parseArgs(['a.vmix', '--dry-run']), { project: 'a.vmix', exe: null, dryRun: true });
  assert.deepEqual(parseArgs(['a.vmix', '--exe', 'C:\\LiveCraft\\livecraft.exe']), {
    project: 'a.vmix',
    exe: 'C:\\LiveCraft\\livecraft.exe',
    dryRun: false,
  });
  assert.throws(() => parseArgs(['a.vmix', '--nope']), /غير معروف/);
});

test('validateProject يرفض غير .vmix والملف المفقود', () => {
  assert.throws(() => validateProject(null), /حدّد ملف/);
  assert.throws(() => validateProject('project.livecraft'), /لازم يكون .vmix/);
  assert.throws(() => validateProject(join(tmpdir(), 'ما-في-ملف-كذا.vmix')), /غير موجود/);
});

test('النسخة المؤقتة مطابقة والأصل ما يتغير', () => {
  const project = tempProject();
  const before = readFileSync(project, 'utf8');
  const { copyPath } = makeVerifiedCopy(project);
  assert.notEqual(copyPath, project);
  assert.equal(readFileSync(copyPath, 'utf8'), before);
  assert.equal(readFileSync(project, 'utf8'), before);
});

test('--dry-run يعرض الخطة بدون تشغيل LiveCraft', () => {
  const project = tempProject();
  const run = spawnSync(process.execPath, [script, project, '--dry-run'], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /--import-report/);
  assert.match(run.stdout, /الأصل ما ينلمس/);
});

test('بدون ملف أو بملف غلط يفشل برسالة واضحة', () => {
  const noFile = spawnSync(process.execPath, [script], { encoding: 'utf8' });
  assert.equal(noFile.status, 2);
  assert.match(noFile.stderr, /حدّد ملف/);

  const wrong = spawnSync(process.execPath, [script, tempProject('مشروع.txt')], { encoding: 'utf8' });
  assert.equal(wrong.status, 2);
  assert.match(wrong.stderr, /لازم يكون .vmix/);
});
