import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(process.cwd());
const dist = resolve(root, 'dist');

await mkdir(dist, { recursive: true });
await copyFile(resolve(root, 'Code.gs'), resolve(dist, 'Code.gs'));
await copyFile(resolve(root, 'appsscript.json'), resolve(dist, 'appsscript.json'));

console.log('Apps Script: Code.gs e appsscript.json copiados para dist/.');
