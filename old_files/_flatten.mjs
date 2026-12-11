// Flatten the multi-file Sass theme into a single self-contained theme.scss.
// Entry point: custom.scss (imports the whole dependency graph).
import fs from 'node:fs';
import path from 'node:path';

const THEME = 'C:/GitHub/_deepseek/bsshtml/theme';
const ENTRY = path.join(THEME, 'custom.scss');

const visited = new Set();

function normKey(p) {
  return process.platform === 'win32' ? p.toLowerCase() : p;
}

function resolveImport(imp, baseDir, loadPaths) {
  const bases = [baseDir, ...loadPaths];
  for (const b of bases) {
    const full = path.resolve(b, imp);
    const dir = path.dirname(full);
    const base = path.basename(full);
    const candidates = [
      full + '.scss',
      path.join(dir, '_' + base + '.scss'),
      full + '.sass',
      path.join(dir, '_' + base + '.sass'),
      path.join(full, '_index.scss'),
      path.join(full, 'index.scss'),
      path.join(full, '_index.sass'),
      path.join(full, 'index.sass'),
    ];
    for (const c of candidates) {
      try {
        if (fs.statSync(c).isFile()) return c;
      } catch {}
    }
  }
  return null;
}

function relFromTheme(abs) {
  return path.relative(THEME, abs).split(path.sep).join('/');
}

function inlineFile(abs, loadPaths) {
  const key = normKey(abs);
  if (visited.has(key)) return '';
  visited.add(key);

  let src = fs.readFileSync(abs, 'utf8');
  if (src.charCodeAt(0) === 0xfeff) src = src.slice(1);

  const lines = src.split(/\r?\n/);
  let out = '';
  const baseDir = path.dirname(abs);

  for (const line of lines) {
    const trimmed = line.trimStart();
    if (!trimmed.startsWith('@import')) {
      out += line + '\n';
      continue;
    }
    // CSS import (url(...) or *.css) -> keep as-is
    if (/^@import\s+url\(/i.test(trimmed)) {
      out += line + '\n';
      continue;
    }
    const m = trimmed.match(/^@import\s+(['"])(.+?)\1/);
    if (!m) {
      out += line + '\n';
      continue;
    }
    const imp = m[2];
    if (imp.toLowerCase().endsWith('.css')) {
      out += line + '\n';
      continue;
    }
    const resolved = resolveImport(imp, baseDir, loadPaths);
    if (!resolved) {
      out += line + '\n';
      continue;
    }
    out += '\n// ============================================================\n';
    out += '// [включено: ' + relFromTheme(resolved) + ']\n';
    out += '// ============================================================\n';
    out += inlineFile(resolved, loadPaths);
    if (!out.endsWith('\n')) out += '\n';
  }
  return out;
}

// Parse the entry file for its top-level @import order (skip comments and url()).
let entrySrc = fs.readFileSync(ENTRY, 'utf8');
if (entrySrc.charCodeAt(0) === 0xfeff) entrySrc = entrySrc.slice(1);

const entryImports = [];
for (const line of entrySrc.split(/\r?\n/)) {
  const trimmed = line.trimStart();
  if (!trimmed.startsWith('@import')) continue;
  if (/^@import\s+url\(/i.test(trimmed)) continue;
  const m = trimmed.match(/^@import\s+(['"])(.+?)\1/);
  if (m && !m[2].toLowerCase().endsWith('.css')) entryImports.push(m[2]);
}

const loadPaths = [THEME];
let result = '';
result += '// ============================================================\n';
result += '// theme.scss — единый исходник темы\n';
result += '// Bootstrap 5.3.3 + Bootswatch Lux 5.3.3 + кастомные правки\n';
result += '// Сборка: build.bat  =>  sass theme.scss theme.css\n';
result += '// ============================================================\n';

for (const imp of entryImports) {
  const resolved = resolveImport(imp, THEME, loadPaths);
  if (!resolved) {
    result += '\n// [НЕ НАЙДЕН: ' + imp + ']\n';
    continue;
  }
  result += '\n// ============================================================\n';
  result += '// [включено: ' + relFromTheme(resolved) + ']\n';
  result += '// ============================================================\n';
  result += inlineFile(resolved, loadPaths);
  if (!result.endsWith('\n')) result += '\n';
}

result += '\n// ============================================================\n';
result += '// конец theme.scss\n';
result += '// ============================================================\n';

const outPath = path.join(THEME, 'theme.scss');
fs.writeFileSync(outPath, result, 'utf8');

console.log('Imports resolved from entry:', entryImports.length);
console.log('Total files inlined:', visited.size);
console.log('Written:', outPath, '(' + result.length + ' chars)');
