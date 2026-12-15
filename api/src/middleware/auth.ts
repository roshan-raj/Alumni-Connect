import type { RequestHandler } from 'express';

/** Lets the request through only when someone is logged in. */
export const requireAuth: RequestHandler = (req, res, next) => {
	if (req.isAuthenticated()) return next();
	res.status(401).json({ message: 'Please log in first.' });
};

/**
 * Lets the request through only for admins. The role is read from the user
 * record in the database on every request (see deserializeUser), so the old
 * browser-only "admin/admin" check can't be bypassed.
 */
export const requireAdmin: RequestHandler = (req, res, next) => {
	if (!req.isAuthenticated()) {
		res.status(401).json({ message: 'Please log in first.' });
		return;
	}
	if (req.user?.role !== 'admin') {
		res.status(403).json({ message: 'Admins only.' });
		return;
	}
	next();
};
