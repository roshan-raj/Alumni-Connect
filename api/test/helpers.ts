import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, inject } from 'vitest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { connectDb } from '../src/db.js';

/**
 * Connects to the test database once per file, wipes it before every test,
 * and returns a fresh app. Each file gets its own database name.
 */
export function setupTestApp(dbName: string) {
	const config = loadConfig({ NODE_ENV: 'test' });
	const app = createApp(config, { rateLimits: false });

	beforeAll(async () => {
		const base = new URL(inject('mongoUri'));
		base.pathname = `/${dbName}`;
		await connectDb(base.toString());
	});

	beforeEach(async () => {
		await mongoose.connection.db?.dropDatabase();
		await mongoose.connection.syncIndexes();
	});

	afterAll(async () => {
		await mongoose.disconnect();
	});

	return app;
}

export const validMember = {
	email: 'asha@example.com',
	username: 'Asha Rao',
	password: 'correct-horse-battery',
	usn: '4MT15CS001',
	phone: '+91 98450 12345',
	dob: '1997-08-14',
	branch: 'Computer Science',
	location: 'Mangaluru',
	classOf: 2019,
};

/** Registers a member and returns an agent that keeps their session cookie. */
export async function registeredAgent(
	app: Parameters<typeof request.agent>[0],
	overrides: Partial<typeof validMember> = {},
) {
	const agent = request.agent(app);
	const res = await agent.post('/api/auth/register').send({ ...validMember, ...overrides });
	if (res.status !== 201) throw new Error(`register failed: ${res.status} ${JSON.stringify(res.body)}`);
	return agent;
}
