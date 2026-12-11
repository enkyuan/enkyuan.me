import tseslint from 'typescript-eslint';
import stylex from '@stylexjs/eslint-plugin';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'python/.venv'] },
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { '@stylexjs': stylex },
    rules: {
      '@stylexjs/valid-styles': 'error',
      '@stylexjs/no-unused': 'error',
      '@stylexjs/valid-shorthands': 'warn',
      '@stylexjs/sort-keys': 'warn',
      '@stylexjs/enforce-extension': 'error',
    },
  },
);
