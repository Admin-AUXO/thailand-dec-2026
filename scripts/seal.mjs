import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dataDir = join(root, 'data');
const file = join(root, 'data.enc');
const key = Buffer.from(process.env.DATA_KEY || '', 'base64');
if (key.length !== 32) {
  console.error('DATA_KEY missing or not 32 bytes');
  process.exit(1);
}

function walk(d, out = []) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    statSync(p).isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}

const mode = process.argv[2];
if (mode === 'seal') {
  const files = {};
  for (const p of walk(dataDir)) files[relative(dataDir, p).replaceAll(String.fromCharCode(92), '/')] = readFileSync(p).toString('base64');
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([c.update(JSON.stringify(files)), c.final()]);
  writeFileSync(file, Buffer.concat([iv, c.getAuthTag(), enc]));
  console.log('sealed', Object.keys(files).length, 'files');
} else if (mode === 'open') {
  const b = readFileSync(file);
  const d = createDecipheriv('aes-256-gcm', key, b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  const files = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString());
  if (existsSync(dataDir)) rmSync(dataDir, { recursive: true });
  for (const [n, v] of Object.entries(files)) {
    const p = join(dataDir, n);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, Buffer.from(v, 'base64'));
  }
  console.log('opened', Object.keys(files).length, 'files');
} else {
  console.error('usage: seal.mjs seal|open');
  process.exit(1);
}
