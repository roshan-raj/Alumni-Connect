/** The shared feed. Mounted at /api/posts; members only. */
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { Post } from '../models/post.js';
import { createPostSchema } from '../schemas.js';

const listQuery = z.object({
	limit: z.coerce.number().int().min(1).max(100).default(50),
});

export function postsRouter(): Router {
	const router = Router();
	router.use(requireAuth);

	// Newest first.
	router.get('/', async (req, res) => {
		const { limit } = listQuery.parse(req.query);
		const posts = await Post.find().sort({ createdAt: -1 }).limit(limit);
		res.json(posts);
	});

	router.post('/', validateBody(createPostSchema), async (req, res) => {
		const { title, content, anonymous } = req.body as z.infer<typeof createPostSchema>;
		// requireAuth above guarantees a user; this check just satisfies the type checker.
		const user = req.user;
		if (!user) return;
		const post = await Post.create({
			author: user._id,
			authorName: anonymous ? 'Anonymous' : user.username,
			anonymous,
			title,
			content,
		});
		res.status(201).json(post);
	});

	return router;
}
