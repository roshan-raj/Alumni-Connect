/** A message sent through the public "Contact us" form. */
import { type InferSchemaType, model, Schema } from 'mongoose';

const contactSchema = new Schema(
	{
		name: { type: String, required: true, trim: true },
		phone: { type: String, trim: true },
		email: { type: String, required: true, trim: true, lowercase: true },
		message: { type: String, required: true, trim: true, maxlength: 5000 },
	},
	{
		timestamps: true,
		toJSON: {
			versionKey: false,
			transform: (_doc, ret: Record<string, unknown>) => {
				ret.id = String(ret._id);
				delete ret._id;
				return ret;
			},
		},
	},
);

export type ContactFields = InferSchemaType<typeof contactSchema>;
export const Contact = model('Contact', contactSchema);
