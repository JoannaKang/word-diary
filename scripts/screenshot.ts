// 첫 화면의 모든 분기를 402×874(아이폰 16 Pro)로 찍는다. google.script.run은 가짜로 대신한다.
// 예시 데이터는 지어낸 것만 — 이 저장소는 공개다.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

type Reply = { ok: unknown } | { fail: string } | 'never';

const FIXTURES: Record<string, { getStatus: Reply; setup?: Reply; click?: boolean }> = {
  loading: { getStatus: 'never' },
  'not-ready': { getStatus: { ok: { ready: false } } },
  working: { getStatus: { ok: { ready: false } }, setup: 'never', click: true },
  ready: { getStatus: { ok: { ready: true, sheetUrl: 'https://example.com/s', folderUrl: 'https://example.com/f' } } },
  'just-prepared': {
    getStatus: { ok: { ready: false } },
    setup: { ok: { ready: true, sheetUrl: 'https://example.com/s', folderUrl: 'https://example.com/f', message: '일기장을 준비했어요.' } },
    click: true,
  },
  error: { getStatus: { fail: 'Exception: 권한이 필요합니다' } },
};

const out = resolve('screenshots');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium' });

// tsx가 함수에 보조 코드를 끼워 넣어 브라우저에서 깨지므로, 가짜 runner는 문자열로 넣는다.
const MOCK = `
  const replies = window.__replies;
  const make = () => {
    let ok = () => {}, fail = () => {};
    const respond = (reply) => {
      if (reply === 'never') return;
      setTimeout(() => (reply.fail ? fail(new Error(reply.fail)) : ok(reply.ok)), 0);
    };
    const runner = {
      withSuccessHandler(fn) { ok = fn; return runner; },
      withFailureHandler(fn) { fail = fn; return runner; },
      getStatus() { respond(replies.getStatus); },
      setup() { respond(replies.setup); },
    };
    return runner;
  };
  window.google = { script: { get run() { return make(); } } };
`;

for (const [name, fx] of Object.entries(FIXTURES)) {
  const page = await browser.newPage({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2 });
  await page.addInitScript({ content: `window.__replies = ${JSON.stringify(fx)};` + MOCK });
  await page.goto('file://' + resolve('dist/index.html'));
  if (fx.click) await page.getByRole('button').click();
  await page.waitForTimeout(400);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log(`${name}: scrollWidth ${width}`);
  await page.close();
}
await browser.close();
