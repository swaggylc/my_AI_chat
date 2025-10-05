import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'
import { fileURLToPath } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueJsx(), vueDevTools()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        // additionalData: '@use "@/style/reset.scss";',
      },
    },
  },
  server: {
    // 开发服务器配置
    port: 5173, // 开发服务器端口
    open: true, // 自动打开浏览器
    proxy: {
      // API代理配置
      '/api': {
        target: 'http://localhost:3000', // 后端API服务器地址
        changeOrigin: true, // 允许跨域
        // rewrite: (path) => path.replace(/^\/api/, '') // 重写路径
      },
    },
  },
})
