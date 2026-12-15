/** The public "Contact us" form. Mounted at /api/contact. */
import { type RequestHandler, Router } from 'express';
import type { z } from 'zod';
import { validateBody } from '../middleware/validate.js';
import { Contact } from '../models/contact.js';
import { contactSchema } from '../schemas.js';

export function contactRouter(limiter: RequestHandler): Router {
	const router = Router();

	router.post('/', limiter, validateBody(contactSchema), async (req, res) => {
		await Contact.create(req.body as z.infer<typeof contactSchema>);
		res.status(201).json({ message: 'Thanks, your message has been sent.' });
	});

	return router;
}
