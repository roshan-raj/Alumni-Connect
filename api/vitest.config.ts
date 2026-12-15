import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		environment: 'node',
		// Starts one MongoDB for the whole run (see test/global-setup.ts).
		globalSetup: ['./test/global-setup.ts'],
		// Test files share that database, so run them one at a time.
		fileParallelism: false,
		testTimeout: 20_000,
		hookTimeout: 120_000,
	},
});
