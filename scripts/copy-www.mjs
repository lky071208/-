// Capacitor 빌드용 www/ 폴더를 만든다.
// 저장소의 정적 리소스만 골라 복사하므로 node_modules·android·ios·README 등은 앱 번들에 들어가지 않는다.
import { cp, mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT = join(ROOT, 'www');

const FILES = ['index.html', 'privacy.html', 'manifest.json', 'sw.js', 'share-data.js'];
const DIRS = ['images', 'icons'];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

for (const f of FILES) {
  await cp(join(ROOT, f), join(OUT, f));
}
for (const d of DIRS) {
  await cp(join(ROOT, d), join(OUT, d), {
    recursive: true,
    filter: (src) => !src.endsWith('icon-source-1024.png'),
  });
}

console.log('www/ ready for Capacitor:', OUT);
