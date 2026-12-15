/** Register, log in, log out, and "who am I". Mounted at /api/auth. */
import { type NextFunction, type Request, type Response, Router } from 'express';
import passport from 'passport';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { hashPassword, User, type UserDocument } from '../models/user.js';
import { loginSchema, type RegisterInput, registerSchema } from '../schemas.js';

export function authRouter(limiter: (req: Request, res: Response, next: NextFunction) => void): Router {
	const router = Router();

	router.post('/register', limiter, validateBody(registerSchema), async (req, res) => {
		const { password, dob, ...rest } = req.body as RegisterInput;

		if (await User.exists({ email: rest.email.toLowerCase() })) {
			res.status(409).json({ message: 'An account with this email already exists.' });
			return;
		}

		const user = await User.create({
			...rest,
			dob: new Date(dob),
			passwordHash: await hashPassword(password),
		});

		// Log the new member straight in, so they don't have to type it all again.
		await logIn(req, user);
		res.status(201).json(user);
	});

	router.post('/login', limiter, validateBody(loginSchema), (req, res, next) => {
		passport.authenticate('local', async (err: unknown, user: UserDocument | false, info?: { message?: string }) => {
			if (err) return next(err);
			if (!user) {
				res.status(401).json({ message: info?.message ?? 'Incorrect email or password.' });
				return;
			}
			try {
				await logIn(req, user);
				// Re-read without the password hash before sending it back.
				res.json(await User.findById(user._id));
			} catch (loginErr) {
				next(loginErr);
			}
		})(req, res, next);
	});

	router.post('/logout', (req, res, next) => {
		req.logout((err) => {
			if (err) return next(err);
			res.status(204).end();
		});
	});

	router.get('/me', requireAuth, (req, res) => {
		res.json(req.user);
	});

	return router;
}

/** Promise wrapper around Passport's callback-style `req.login`. It also rotates the session id. */
function logIn(req: Request, user: UserDocument): Promise<void> {
	return new Promise((resolve, reject) => {
		req.login(user, (err) => (err ? reject(err) : resolve()));
	});
}
