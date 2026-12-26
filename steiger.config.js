import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // Imported file by file (@/shared/ui/button), so `shadcn add` needs no index.ts edits.
    files: ['./src/shared/ui/**', './src/shared/lib/**'],
    rules: {
      'fsd/public-api': 'off',
    },
  },
]);
