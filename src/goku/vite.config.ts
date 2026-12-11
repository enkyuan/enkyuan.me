import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import stylex from '@stylexjs/unplugin';

export default defineConfig({
  // `@/x` is `src/x`. tsconfig.json's `paths` says the same for TypeScript.
  resolve: {
    alias: { '@': '/src' },
  },
  // StyleX must run before the React plugin so Fast Refresh keeps working. It resolves `@/` on its own
  // (`/ROOT` is the project root) to find the `defineVars` behind an imported theme token.
  plugins: [stylex.vite({ useCSSLayers: true, aliases: { '@/*': ['/ROOT/src/*'] } }), react()],
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
