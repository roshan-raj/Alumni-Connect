/**
 * Request body shapes, checked with zod before any handler runs.
 *
 * Validating at the edge means handlers can trust their input, and the client
 * gets a 400 with field-level messages instead of a vague database error.
 */
import { z } from 'zod';

const currentYear = new Date().getFullYear();

export const registerSchema = z.object({
	email: z.email().max(254),
	username: z.string().trim().min(2).max(80),
	password: z.string().min(8, 'Password must be at least 8 characters').max(128),
	usn: z.string().trim().min(1).max(20),
	phone: z
		.string()
		.trim()
		.regex(/^\+?[0-9 ()-]{7,20}$/, 'Enter a valid phone number'),
	/** ISO date string from an <input type="date">, e.g. "1998-04-21". */
	dob: z.iso.date(),
	branch: z.string().trim().min(1).max(80),
	location: z.string().trim().min(1).max(120),
	classOf: z.coerce
		.number()
		.int()
		.min(1950)
		.max(currentYear + 6),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
	email: z.email(),
	password: z.string().min(1),
});

export const createPostSchema = z.object({
	title: z.string().trim().min(1).max(140),
	content: z.string().trim().min(1).max(5000),
	/** Show the post as "Anonymous" instead of the author's name. */
	anonymous: z.boolean().default(false),
});

export const contactSchema = z.object({
	name: z.string().trim().min(1).max(120),
	phone: z.string().trim().max(20).optional().default(''),
	email: z.email(),
	message: z.string().trim().min(1).max(5000),
});
