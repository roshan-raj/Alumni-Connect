import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

/**
 * Validates `req.body` against a zod schema. On success the parsed (and
 * trimmed/coerced) value replaces the body; on failure it answers 400 with the
 * problems per field, e.g. `{ errors: { email: ["Invalid email address"] } }`.
 */
export function validateBody(schema: ZodType): RequestHandler {
	return (req, res, next) => {
		const result = schema.safeParse(req.body ?? {});
		if (!result.success) {
			const errors: Record<string, string[]> = {};
			for (const issue of result.error.issues) {
				const field = issue.path.join('.') || '_';
				errors[field] ??= [];
				errors[field].push(issue.message);
			}
			res.status(400).json({ message: 'Please check the highlighted fields.', errors });
			return;
		}
		req.body = result.data;
		next();
	};
}
