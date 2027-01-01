import { configDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { modelVersionsIn } from './scripts/model-versions.mjs';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    // As `next.config.mjs` does.
    env: { MODEL_VERSIONS: JSON.stringify(modelVersionsIn('public')) },
    setupFiles: ['./vitest.setup.ts'],
    // Why: next-intl imports next/navigation without its extension, which only a bundler resolves.
    server: { deps: { inline: ['next-intl'] } },
    // Why: .claude/worktrees/ holds checkouts of other branches inside the repo.
    // Git ignores it, vitest does not, so their tests would run against this tree.
    exclude: [...configDefaults.exclude, '**/.claude/worktrees/**'],
  },
});
