import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const repositoryName =
    process.env.GITHUB_REPOSITORY?.split('/')[1] || 'burn-up-down';

  return {
    base: mode === 'production' ? `/${repositoryName}/` : '/',
    plugins: [react()],
  };
});
