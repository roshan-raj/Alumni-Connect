/** Admin-only views. Mounted at /api/admin. */
import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { Contact } from '../models/contact.js';
import { User } from '../models/user.js';

export function adminRouter(): Router {
	const router = Router();
	router.use(requireAdmin);

	// Every member, newest first. Password hashes are never selected.
	router.get('/users', async (_req, res) => {
		res.json(await User.find().sort({ createdAt: -1 }));
	});

	// Messages from the contact form, newest first.
	router.get('/messages', async (_req, res) => {
		res.json(await Contact.find().sort({ createdAt: -1 }).limit(200));
	});

	return router;
}
