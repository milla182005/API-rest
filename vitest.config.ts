import { defineConfig } from 'vitest/config';

// Les deux premiers niveaux de tests. Le troisième, dans un vrai navigateur, est dans e2e/.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unitaire',
          include: ['{server,client}/**/*.test.ts', 'architecture.test.ts'],
          exclude: ['**/*.integration.test.ts'],
        },
      },
      { test: { name: 'integration', include: ['server/**/*.integration.test.ts'] } },
    ],
  },
});
