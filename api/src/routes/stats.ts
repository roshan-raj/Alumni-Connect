/** Public counters for the landing page. Mounted at /api/stats. */
import { Router } from 'express';
import { Post } from '../models/post.js';
import { User } from '../models/user.js';

export function statsRouter(): Router {
	const router = Router();
	router.get('/', async (_req, res) => {
		const [members, posts] = await Promise.all([User.estimatedDocumentCount(), Post.estimatedDocumentCount()]);
		res.json({ members, posts });
	});
	return router;
}
