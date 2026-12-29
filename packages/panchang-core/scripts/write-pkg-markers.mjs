import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(resolve(root, 'dist/esm'), { recursive: true });
mkdirSync(resolve(root, 'dist/cjs'), { recursive: true });
writeFileSync(resolve(root, 'dist/esm/package.json'), JSON.stringify({ type: 'module' }, null, 2));
writeFileSync(resolve(root, 'dist/cjs/package.json'), JSON.stringify({ type: 'commonjs' }, null, 2));
console.log('Wrote ESM and CJS package markers for @surya/panchang-core');
