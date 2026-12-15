/**
 * A registered student or alumnus.
 *
 * The password hash is stored with `select: false`, so it is never loaded
 * unless a query asks for it explicitly (only the login check does). On top of
 * that, `toJSON` strips it, so it can't leak through an API response by mistake.
 */
import bcrypt from 'bcryptjs';
import { type HydratedDocument, type InferSchemaType, model, Schema } from 'mongoose';

/** bcrypt work factor. 12 is a sensible default for 2020s hardware. */
const BCRYPT_ROUNDS = 12;

export const ROLES = ['member', 'admin'] as const;
export type Role = (typeof ROLES)[number];

const userSchema = new Schema(
	{
		email: { type: String, required: true, unique: true, lowercase: true, trim: true },
		username: { type: String, required: true, trim: true },
		passwordHash: { type: String, required: true, select: false },
		role: { type: String, enum: ROLES, default: 'member' },
		/** University seat number (USN). */
		usn: { type: String, required: true, trim: true },
		phone: { type: String, required: true, trim: true },
		dob: { type: Date, required: true },
		branch: { type: String, required: true, trim: true },
		location: { type: String, required: true, trim: true },
		/** Graduation year, e.g. 2019. */
		classOf: { type: Number, required: true },
	},
	{
		timestamps: true,
		toJSON: {
			versionKey: false,
			transform: (_doc, ret: Record<string, unknown>) => {
				ret.id = String(ret._id);
				delete ret._id;
				delete ret.passwordHash;
				return ret;
			},
		},
	},
);

export type UserFields = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocument<UserFields>;

export const User = model('User', userSchema);

export function hashPassword(password: string): Promise<string> {
	return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
	return bcrypt.compare(password, hash);
}
