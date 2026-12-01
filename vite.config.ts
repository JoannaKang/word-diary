import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Apps Script HtmlService는 HTML 파일 하나만 받으므로 CSS·JS를 모두 인라인한다.
export default defineConfig({
  root: 'src/client',
  plugins: [viteSingleFile()],
  build: { outDir: '../../dist', emptyOutDir: true },
});
