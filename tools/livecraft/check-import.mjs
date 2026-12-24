#!/usr/bin/env node
// فحص استيراد LiveCraft بأمان: لا يمرّر ملف .vmix الأصلي إلى LiveCraft أبدًا.
// ينسخ المشروع إلى مجلد مؤقت، يتحقق من بصمة النسخة، ثم يشغّل
// `livecraft --import-report <النسخة>` ويطبع التقرير. لا بث، لا كاميرات،
// ولا تعديل على أي ملف مشروع.
//
// الاستخدام (Windows، على جهاز تجربة مو جهاز البث الأساسي):
//   node tools/livecraft/check-import.mjs "D:\نسخة-مشروع-المجلس.vmix"
//   node tools/livecraft/check-import.mjs "D:\نسخة.vmix" --exe "D:\LiveCraft\livecraft.exe"
//   node tools/livecraft/check-import.mjs "D:\نسخة.vmix" --dry-run   (عرض الخطة فقط)

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve } from 'node:path';

export function parseArgs(argv) {
  const out = { project: null, exe: null, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') out.dryRun = true;
    else if (a === '--exe') out.exe = argv[++i] ?? null;
    else if (a.startsWith('--')) throw new Error(`خيار غير معروف: ${a}`);
    else if (!out.project) out.project = a;
    else throw new Error(`وسيط زائد: ${a}`);
  }
  return out;
}

export function validateProject(project) {
  if (!project) {
    throw new Error('حدّد ملف مشروع .vmix (نسخة منه، مو الأصل). مثال: node tools/livecraft/check-import.mjs "نسخة-المشروع.vmix"');
  }
  if (extname(project).toLowerCase() !== '.vmix') {
    throw new Error(`الملف لازم يكون .vmix، وصلني: ${basename(project)}`);
  }
  if (!existsSync(project) || !statSync(project).isFile()) {
    throw new Error(`الملف غير موجود: ${project}`);
  }
  return resolve(project);
}

function sha256(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

// ينسخ المشروع لمجلد مؤقت ويرجع مسار النسخة بعد التحقق من تطابق البصمة.
export function makeVerifiedCopy(projectPath) {
  const dir = mkdtempSync(join(tmpdir(), 'matam-tv-livecraft-'));
  const copyPath = join(dir, 'project-copy.vmix');
  copyFileSync(projectPath, copyPath);
  if (sha256(projectPath) !== sha256(copyPath)) {
    rmSync(dir, { recursive: true, force: true });
    throw new Error('بصمة النسخة ما طابقت الأصل — توقف، لا تكمل الفحص.');
  }
  return { dir, copyPath };
}

export function findExe(explicit) {
  if (explicit) {
    if (!existsSync(explicit)) throw new Error(`livecraft.exe غير موجود في: ${explicit}`);
    return resolve(explicit);
  }
  // بحث في PATH بدون تشغيل أي شي
  const names = process.platform === 'win32' ? ['livecraft.exe', 'livecraft'] : ['livecraft'];
  for (const dir of (process.env.PATH ?? '').split(process.platform === 'win32' ? ';' : ':')) {
    for (const name of names) {
      const candidate = join(dir, name);
      if (dir && existsSync(candidate)) return candidate;
    }
  }
  throw new Error(
    'ما لقيت livecraft في PATH. نزّل النسخة Portable الرسمية وفكّها، ثم مرّر مسارها: --exe "D:\\LiveCraft\\livecraft.exe"',
  );
}

function main() {
  const { project, exe, dryRun } = parseArgs(process.argv.slice(2));
  const projectPath = validateProject(project);
  const { dir, copyPath } = makeVerifiedCopy(projectPath);
  try {
    console.log(`المشروع: ${projectPath}`);
    console.log(`النسخة المؤقتة (هي اللي تنفحص، الأصل ما ينلمس): ${copyPath}`);
    if (dryRun) {
      console.log('وضع --dry-run: ما شغّلت LiveCraft. الأمر اللي كان بيشتغل:');
      console.log(`  livecraft --import-report "${copyPath}"`);
      return;
    }
    const exePath = findExe(exe);
    console.log(`LiveCraft: ${exePath}`);
    console.log('تشغيل تقرير الاستيراد…\n');
    const run = spawnSync(exePath, ['--import-report', copyPath], { encoding: 'utf8' });
    if (run.stdout) process.stdout.write(run.stdout);
    if (run.stderr) process.stderr.write(run.stderr);
    if (run.error) throw run.error;
    console.log(`\nانتهى الفحص (رمز الخروج ${run.status ?? 'غير معروف'}).`);
    console.log('راجع التقرير مقابل قائمة الفحص في tools/livecraft/README.md قبل أي خطوة ثانية.');
    process.exitCode = run.status ?? 1;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('check-import.mjs')) {
  try {
    main();
  } catch (err) {
    console.error(`✖ ${err.message}`);
    process.exitCode = 2;
  }
}
