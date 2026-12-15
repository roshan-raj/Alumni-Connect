import mongoose from 'mongoose';

/** Opens the shared Mongoose connection. Models and the session store all use it. */
export async function connectDb(uri: string): Promise<void> {
	mongoose.set('strictQuery', true);
	await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
	// Make sure unique indexes (like one account per email) exist before traffic arrives.
	await mongoose.connection.syncIndexes();
}

export function disconnectDb(): Promise<void> {
	return mongoose.disconnect();
}
