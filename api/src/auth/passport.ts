/**
 * Email + password login with Passport.
 *
 * Only the user's id goes into the session; the full record is loaded again on
 * each request, so a role change or deleted account takes effect right away.
 */
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { User, type UserDocument, verifyPassword } from '../models/user.js';

declare global {
	namespace Express {
		// What `req.user` holds after login.
		interface User extends UserDocument {}
	}
}

/** Same message for "no such email" and "wrong password", so the login form can't be used to find out who has an account. */
const BAD_LOGIN = 'Incorrect email or password.';

export function configurePassport(): void {
	passport.use(
		new LocalStrategy({ usernameField: 'email', passwordField: 'password' }, async (email, password, done) => {
			try {
				const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
				if (!user || !(await verifyPassword(password, user.passwordHash))) {
					return done(null, false, { message: BAD_LOGIN });
				}
				return done(null, user);
			} catch (err) {
				return done(err);
			}
		}),
	);

	passport.serializeUser((user, done) => {
		done(null, String(user._id));
	});

	passport.deserializeUser(async (id: string, done) => {
		try {
			// `false` logs the session out quietly if the user was deleted.
			done(null, (await User.findById(id)) ?? false);
		} catch (err) {
			done(err);
		}
	});
}
