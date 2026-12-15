import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config.js';

describe('loadConfig', () => {
	it('refuses to start in production without a strong session secret', () => {
		expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(/SESSION_SECRET/);
		expect(() => loadConfig({ NODE_ENV: 'production', SESSION_SECRET: 'short' })).toThrow(/SESSION_SECRET/);
	});

	it('uses secure cookies in production and parses CORS origins', () => {
		const config = loadConfig({
			NODE_ENV: 'production',
			SESSION_SECRET: 'x'.repeat(40),
			CORS_ORIGIN: 'https://a.example, https://b.example',
		});
		expect(config.cookieSecure).toBe(true);
		expect(config.corsOrigins).toEqual(['https://a.example', 'https://b.example']);
	});

	it('works with no settings in development', () => {
		const config = loadConfig({});
		expect(config.port).toBe(3000);
		expect(config.cookieSecure).toBe(false);
	});
});
