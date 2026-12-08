import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath, URL } from 'node:url'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import type { Plugin } from 'vite'

/** Module ảo `virtual:sql-wasm`: nội dung file sql-wasm.wasm dạng base64. */
function sqlWasmInline(): Plugin {
  const ID = 'virtual:sql-wasm'
  return {
    name: 'sql-wasm-inline',
    resolveId: (id) => (id === ID ? '\0' + ID : undefined),
    load(id) {
      if (id !== '\0' + ID) return
      const file = createRequire(import.meta.url).resolve('sql.js/dist/sql-wasm.wasm')
      return `export default ${JSON.stringify(readFileSync(file).toString('base64'))}`
    },
  }
}

export default defineConfig({
  // viteSingleFile: gom JS, CSS, worker và wasm vào một file dist/index.html duy nhất.
  // sqlWasmInline có ở cả 2 nơi: plugins (dev server phục vụ worker qua pipeline chính) và worker.plugins (build).
  plugins: [react(), tailwindcss(), viteSingleFile(), sqlWasmInline()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Worker dạng classic (iife): Chrome chặn module worker tạo từ blob khi mở file:// trực tiếp.
  worker: { format: 'iife', plugins: () => [sqlWasmInline()] },
  build: {
    chunkSizeWarningLimit: 5000,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    testTimeout: 60000,
  },
})
