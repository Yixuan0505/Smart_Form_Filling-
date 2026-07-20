import { fileURLToPath, URL } from 'url';
import { defineConfig } from 'vite';
import { resolve } from 'path';
import { tmpdir } from 'os';
import { devLogger } from '@meituan-nocode/vite-plugin-dev-logger';
import {
  devHtmlTransformer,
  prodHtmlTransformer,
} from '@meituan-nocode/vite-plugin-nocode-html-transformer';
import react from '@vitejs/plugin-react';

const CHAT_VARIABLE = process.env.CHAT_VARIABLE || '';
const PUBLIC_PATH = process.env.PUBLIC_PATH || '';

  const isProdEnv = process.env.NODE_ENV === 'production';
  // 仅当显式开启 NoCode 编辑器集成时才启用相关插件；
  // 普通浏览器访问开发服务器时关闭，避免注入的 NoCode 运行时脚本在脱离编辑器环境时导致白屏。
  const enableNocode = process.env.NOCODE_ENABLE === '1';
  const publicPath = (isProdEnv && CHAT_VARIABLE)
    ? PUBLIC_PATH + '/' + CHAT_VARIABLE
    : PUBLIC_PATH + '/';
  const outDir = (isProdEnv && CHAT_VARIABLE) ? 'build/' + CHAT_VARIABLE : 'build';

  async function loadPlugins() {
    const plugins = isProdEnv
    ? CHAT_VARIABLE
      ? [react(), prodHtmlTransformer(CHAT_VARIABLE)]
      : [react()]
    : enableNocode
      ? [
          devLogger({
            dirname: resolve(tmpdir(), '.nocode-dev-logs'),
            maxFiles: '3d',
          }),
          react(),
          devHtmlTransformer(CHAT_VARIABLE),
        ]
      : [react()];

    if (process.env.NOCODE_COMPILER_PATH) {
      const { componentCompiler } = await import(process.env.NOCODE_COMPILER_PATH);
      plugins.push(componentCompiler());
    }
    return plugins;
  }

// https://vitejs.dev/config/
export default defineConfig(async () => {
  const plugins = await loadPlugins();
  
  return {
    server: {
      host: '::',
      port: '8080',
      hmr: {
        overlay: false,
      },
    },
    plugins,
    base: publicPath,
    build: {
      outDir,
    },
    resolve: {
      alias: [
        {
          find: '@',
          replacement: fileURLToPath(new URL('./src', import.meta.url)),
        },
        {
          find: 'lib',
          replacement: resolve(__dirname, 'lib'),
        },
      ],
    },
  };
});
