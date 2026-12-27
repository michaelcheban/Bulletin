import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({plugins:[react(),tailwindcss()],test:{environment:'happy-dom',setupFiles:'./tests/setup.ts',maxWorkers:2},build:{target:'es2022'}});
