/**
 * Builds the Express app. Kept separate from `server.ts` so tests can create
 * an app against a throwaway database without opening a network port.
 */
import { existsSync } from 'node:fs';
import path from 'node:path';
import MongoStore from 'connect-mongo';
import cors from 'cors';
import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import session from 'express-session';
import helmet from 'helmet';
import mongoose from 'mongoose';
import morgan from 'morgan';
import passport from 'passport';
import { configurePassport } from './auth/passport.js';
import type { Config } from './config.js';
import { adminRouter } from './routes/admin.js';
import { authRouter } from './routes/auth.js';
import { contactRouter } from './routes/contact.js';
import { postsRouter } from './routes/posts.js';
import { statsRouter } from './routes/stats.js';

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export type AppOptions = {
	/** Turn request rate limits off (used by the tests). Defaults to on. */
	rateLimits?: boolean;
};

export function createApp(config: Config, options: AppOptions = {}): express.Express {
	const app = express();
	const isProd = config.env === 'production';

	// Behind a proxy (Cloudflare, a load balancer) the client IP and HTTPS flag
	// come from X-Forwarded-* headers. Trust one hop in production.
	if (isProd) app.set('trust proxy', 1);
	app.disable('x-powered-by');

	app.use(
		helmet({
			contentSecurityPolicy: {
				directives: {
					// Angular adds component styles as <style> tags at runtime.
					'style-src': ["'self'", "'unsafe-inline'"],
					'img-src': ["'self'", 'data:'],
				},
			},
		}),
	);

	// Only needed when the site and the API live on different origins. In
	// development the Angular dev server proxies /api, so this list is empty.
	if (config.corsOrigins.length > 0) {
		app.use(cors({ origin: config.corsOrigins, credentials: true }));
	}

	if (config.env !== 'test') app.use(morgan(isProd ? 'combined' : 'dev'));
	app.use(express.json({ limit: '100kb' }));

	app.use(
		session({
			name: 'ac.sid',
			secret: config.sessionSecret,
			resave: false,
			saveUninitialized: false,
			// Sessions live in MongoDB so logins survive restarts. The store reuses
			// Mongoose's connection rather than opening a second one.
			store: MongoStore.create({
				// biome-ignore lint/suspicious/noExplicitAny: mongoose bundles its own copy of the mongodb driver types
				clientPromise: mongoClient() as any,
				ttl: ONE_WEEK_MS / 1000,
			}),
			cookie: {
				httpOnly: true, // not readable from page scripts
				sameSite: 'lax',
				secure: config.cookieSecure,
				maxAge: ONE_WEEK_MS,
			},
		}),
	);

	configurePassport();
	app.use(passport.initialize());
	app.use(passport.session());

	const limitsOn = options.rateLimits ?? true;
	const authLimiter = makeLimiter(limitsOn, 20); // login + register: 20 tries / 15 min / IP
	const contactLimiter = makeLimiter(limitsOn, 5); // contact form: 5 / 15 min / IP

	const api = express.Router();
	api.get('/health', (_req, res) => {
		res.json({ ok: true, db: mongoose.connection.readyState === 1 });
	});
	api.use('/auth', authRouter(authLimiter));
	api.use('/posts', postsRouter());
	api.use('/contact', contactRouter(contactLimiter));
	api.use('/admin', adminRouter());
	api.use('/stats', statsRouter());
	api.use((_req, res) => {
		res.status(404).json({ message: 'Not found.' });
	});
	app.use('/api', api);

	// In production the API also serves the built Angular site, so the browser
	// talks to one origin and the session cookie just works.
	if (existsSync(path.join(config.webDist, 'index.html'))) {
		const webDist = path.resolve(config.webDist);
		app.use(express.static(webDist, { index: false, maxAge: '1h' }));
		// Any other GET is an Angular route: send index.html and let the router handle it.
		app.get('/{*path}', (_req, res) => {
			res.sendFile(path.join(webDist, 'index.html'));
		});
	}

	app.use(errorHandler(isProd));
	return app;
}

/**
 * Resolves with Mongoose's MongoDB client once the connection is open. The app
 * can be built before `connectDb()` runs (the tests do this), and Mongoose only
 * creates the client when it connects, so wait for that instead of reading it now.
 */
function mongoClient(): Promise<ReturnType<typeof mongoose.connection.getClient>> {
	const conn = mongoose.connection;
	if (conn.readyState === mongoose.ConnectionStates.connected) return Promise.resolve(conn.getClient());
	return new Promise((resolve) => {
		conn.once('connected', () => resolve(conn.getClient()));
	});
}

function makeLimiter(enabled: boolean, limit: number): RequestHandler {
	if (!enabled) return (_req, _res, next) => next();
	return rateLimit({
		windowMs: 15 * 60 * 1000,
		limit,
		standardHeaders: 'draft-8',
		legacyHeaders: false,
		message: { message: 'Too many attempts. Please try again in a few minutes.' },
	});
}

/** Last stop for errors. Express 5 forwards errors thrown in async handlers here too. */
function errorHandler(isProd: boolean): ErrorRequestHandler {
	return (err, _req, res, _next) => {
		// MongoDB duplicate key, e.g. two sign-ups with the same email at once.
		if (err?.code === 11000) {
			res.status(409).json({ message: 'That record already exists.' });
			return;
		}
		if (err?.type === 'entity.parse.failed') {
			res.status(400).json({ message: 'The request body is not valid JSON.' });
			return;
		}
		console.error(err);
		const status = typeof err?.status === 'number' ? err.status : 500;
		res.status(status).json({
			message: isProd || status === 500 ? 'Something went wrong.' : String(err?.message ?? err),
		});
	};
}
