/**
 * Runtime configuration, read once from environment variables.
 *
 * Everything the app needs from the outside world is validated here, so a
 * missing or malformed variable fails fast at startup with a clear message
 * instead of causing a confusing error later on.
 */
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const envSchema = z.object({
	NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
	PORT: z.coerce.number().int().positive().default(3000),
	MONGODB_URI: z.string().min(1).default('mongodb://localhost:27017/alumni-connect'),
	SESSION_SECRET: z.string().min(1).optional(),
	/** Comma-separated list of extra origins allowed to call the API with cookies. */
	CORS_ORIGIN: z.string().optional(),
	COOKIE_SECURE: z.enum(['true', 'false']).optional(),
	/** Folder with the built Angular app. When it exists, the API also serves the site. Defaults to ../web/dist/web/browser. */
	WEB_DIST: z.string().optional(),
});

export type Config = {
	env: 'development' | 'test' | 'production';
	port: number;
	mongoUri: string;
	sessionSecret: string;
	corsOrigins: string[];
	cookieSecure: boolean;
	webDist: string;
};

export function loadConfig(source: NodeJS.ProcessEnv = process.env): Config {
	const env = envSchema.parse(source);
	const isProd = env.NODE_ENV === 'production';

	// A guessable session secret lets anyone forge a login cookie, so refuse to
	// start in production without a real one. Development gets a fixed default
	// so `pnpm dev` works out of the box.
	if (isProd && (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32)) {
		throw new Error('SESSION_SECRET must be set to at least 32 characters in production.');
	}

	return {
		env: env.NODE_ENV,
		port: env.PORT,
		mongoUri: env.MONGODB_URI,
		sessionSecret: env.SESSION_SECRET ?? 'dev-only-session-secret-do-not-use-in-production',
		corsOrigins: (env.CORS_ORIGIN ?? '')
			.split(',')
			.map((origin) => origin.trim())
			.filter(Boolean),
		cookieSecure: env.COOKIE_SECURE ? env.COOKIE_SECURE === 'true' : isProd,
		// By default, look for the Angular build next to this package (works from src/ and dist/).
		webDist: env.WEB_DIST ?? fileURLToPath(new URL('../../web/dist/web/browser', import.meta.url)),
	};
}
