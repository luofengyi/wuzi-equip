import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import path from 'path'

const target = {
  test: 'http://47.96.21.194:8102/',
  local: 'http://localhost:8102/',
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const useMock = env.VITE_USE_MOCK === 'true'

  return {
    plugins: [
      vue(),
      AutoImport({
        resolvers: [ElementPlusResolver()],
        imports: ['vue', 'vue-router', 'pinia'],
        dts: 'src/auto-imports.d.ts',
      }),
      Components({
        resolvers: [ElementPlusResolver()],
        dts: 'src/components.d.ts',
      }),
    ],
    resolve: {
      // .ts 优先于 .js，避免迁移后旧 request.js 等同名文件被误加载
      extensions: ['.mjs', '.ts', '.mts', '.tsx', '.js', '.jsx', '.json'],
      alias: {
        vue: '@vue/compat/dist/vue.esm-bundler.js',
        '@': path.resolve(__dirname, 'src'),
        assets: path.resolve(__dirname, 'src/assets'),
        styles: path.resolve(__dirname, 'src/style'),
      },
    },
    base: mode === 'production' ? './' : '/',
    css: {
      preprocessorOptions: {
        less: { javascriptEnabled: true },
      },
    },
    server: {
      host: true,
      port: 5173,
      open: '/',
      proxy: useMock
        ? {}
        : {
            '/api': { target: target.local, changeOrigin: true },
            '/analysis': { target: target.local, changeOrigin: true },
            '/upload': { target: target.local, changeOrigin: true },
            '/query': { target: target.local, changeOrigin: true },
          },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  }
})
