/**
 * A post on the shared feed.
 *
 * The author always comes from the logged-in session, never from the request
 * body, so nobody can post under someone else's name. `authorName` is a copy
 * of the name shown on the post ("Anonymous" when the author chose that).
 */
import { type InferSchemaType, model, Schema, Types } from 'mongoose';

const postSchema = new Schema(
	{
		author: { type: Types.ObjectId, ref: 'User', required: true, index: true },
		authorName: { type: String, required: true },
		anonymous: { type: Boolean, default: false },
		title: { type: String, required: true, trim: true, maxlength: 140 },
		content: { type: String, required: true, trim: true, maxlength: 5000 },
	},
	{
		timestamps: true,
		toJSON: {
			versionKey: false,
			transform: (_doc, ret: Record<string, unknown>) => {
				ret.id = String(ret._id);
				delete ret._id;
				// Keep anonymous posts anonymous: don't reveal who wrote them.
				if (ret.anonymous) delete ret.author;
				else ret.author = String(ret.author);
				return ret;
			},
		},
	},
);

postSchema.index({ createdAt: -1 });

export type PostFields = InferSchemaType<typeof postSchema>;
export const Post = model('Post', postSchema);
