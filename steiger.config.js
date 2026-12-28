import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
  ...fsd.configs.recommended,
  {
    files: ['./src/{pages,widgets,features,entities}/*/hooks', './src/{pages,widgets,features,entities}/*/hooks/**'],
    rules: {
      'fsd/segments-by-purpose': 'off',
    },
  },
  {
    files: ['./src/shared/ui/**', './src/shared/lib/**'],
    rules: {
      'fsd/public-api': 'off',
    },
  },
]);
