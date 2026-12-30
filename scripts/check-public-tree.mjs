import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const ignored = new Set(['.git', 'node_modules']);
const allowedRoot = new Set([
  '.gitignore', 'README.md', 'AGENTS.md', 'SECURITY.md', 'CHANGELOG.md', 'LICENSE',
  'package.json', 'package-lock.json', 'local.example.json', 'config.mjs',
  'pilot.mjs', 'screenshot-pilot.mjs', 'folder-move.mjs',
]);
const allowedNested = /^(docs\/[^/]+\.md|test\/[^/]+\.test\.mjs|scripts\/[^/]+\.mjs)$/;
const rules = [
  ['private key material', /-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/],
  ['absolute personal home path', /\/(?:Users|home)\/[a-zA-Z0-9_.-]+\//],
  ['Apple device identifier pattern', /\b[0-9a-f]{8}-[0-9a-f]{16}\b/i],
  ['potential credential assignment', /(?:api[_-]?key|access[_-]?token|password|client[_-]?secret)\s*[:=]\s*["'][a-zA-Z0-9_-]{16,}["']/i],
  ['email address', /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/],
  ['private network host', /\b[a-z0-9-]+\.(?:local|ts\.net|tailnet)\b/i],
  ['private IPv4 or CGNAT address', /(?<![\d.])(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2[0-9]|3[01])\.\d{1,3}\.\d{1,3}|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3})(?![\d.])/],
  ['potential provider token', /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|tskey-[A-Za-z0-9_-]{16,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})\b/],
];
const problems = [];
let count = 0;
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (dir === root && ignored.has(entry.name)) {
      if (!entry.isDirectory()) problems.push(entry.name + ': expected generated directory');
      continue;
    }
    const path = join(dir, entry.name);
    const rel = relative(root, path);
    if (entry.isSymbolicLink()) {
      problems.push(rel + ': symlink not permitted');
      continue;
    }
    if (entry.isDirectory()) {
      if (dir === root && !['docs', 'test', 'scripts'].includes(entry.name)) {
        problems.push(rel + ': unexpected directory; private state must remain external');
        continue;
      }
      walk(path);
      continue;
    }
    if (!entry.isFile() || !(allowedRoot.has(rel) || allowedNested.test(rel))) {
      problems.push(rel + ': unexpected file');
      continue;
    }
    count++;
    const bytes = readFileSync(path);
    if (bytes.includes(0)) {
      problems.push(rel + ': binary content not allowed');
      continue;
    }
    const text = bytes.toString('utf8');
    if (!Buffer.from(text, 'utf8').equals(bytes)) {
      problems.push(rel + ': invalid UTF-8');
      continue;
    }
    for (const [label, pattern] of rules) {
      if (pattern.test(text)) problems.push(rel + ': ' + label);
    }
  }
}
walk(root);
if (problems.length) {
  for (const problem of problems) console.error(problem);
  process.exitCode = 1;
} else {
  console.log('Checked ' + count + ' publication-candidate text files; no flagged patterns or unexpected paths. Manual review still required.');
}
