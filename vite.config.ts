import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// vitejs.dev
export default defineConfig({
  plugins: [react()],
  test: { // TypeScript теперь знает о свойстве 'test'
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/vitest.setup.ts',
  },
})
