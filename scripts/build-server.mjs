// src/server/main.ts → dist/Code.js. Apps Script는 모듈을 모르므로 하나로 묶고,
// 웹앱·google.script.run이 부를 함수만 최상위 function으로 꺼낸다.
import { build } from 'esbuild';
import { copyFileSync } from 'node:fs';

export const ENTRY_POINTS = ['doGet', 'getStatus', 'setup'];

const footer = ENTRY_POINTS.map((name) => `function ${name}(a) { return WordDiary.${name}(a); }`).join('\n');

await build({
  entryPoints: ['src/server/main.ts'],
  bundle: true,
  format: 'iife',
  globalName: 'WordDiary',
  target: 'es2020',
  outfile: 'dist/Code.js',
  footer: { js: footer },
  logLevel: 'warning',
});
copyFileSync('appsscript.json', 'dist/appsscript.json');
