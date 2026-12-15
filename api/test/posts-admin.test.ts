import mongoose from 'mongoose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { User } from '../src/models/user.js';
import { registeredAgent, setupTestApp } from './helpers.js';

const app = setupTestApp('posts-admin-tests');

describe('posts', () => {
	it('needs a login', async () => {
		expect((await request(app).get('/api/posts')).status).toBe(401);
		expect((await request(app).post('/api/posts').send({ title: 'x', content: 'y' })).status).toBe(401);
	});

	it('takes the author from the session, not the request', async () => {
		const agent = await registeredAgent(app);
		const res = await agent
			.post('/api/posts')
			.send({ title: 'Hello', content: 'First post', authorName: 'Someone else' });

		expect(res.status).toBe(201);
		expect(res.body.authorName).toBe('Asha Rao');
		expect(res.body.author).toBeTypeOf('string');
	});

	it('hides who wrote an anonymous post', async () => {
		const agent = await registeredAgent(app);
		const res = await agent.post('/api/posts').send({ title: 'Psst', content: 'Secret', anonymous: true });

		expect(res.body.authorName).toBe('Anonymous');
		expect(res.body).not.toHaveProperty('author');
	});

	it('lists newest first', async () => {
		const agent = await registeredAgent(app);
		await agent.post('/api/posts').send({ title: 'Older', content: 'a' });
		await agent.post('/api/posts').send({ title: 'Newer', content: 'b' });

		const res = await agent.get('/api/posts');
		expect(res.body.map((p: { title: string }) => p.title)).toEqual(['Newer', 'Older']);
	});
});

describe('admin', () => {
	it('is closed to guests and to members', async () => {
		expect((await request(app).get('/api/admin/users')).status).toBe(401);
		const member = await registeredAgent(app);
		expect((await member.get('/api/admin/users')).status).toBe(403);
	});

	it('lists members for an admin, without password hashes', async () => {
		const admin = await registeredAgent(app, { email: 'admin@example.com', username: 'Admin' });
		await User.updateOne({ email: 'admin@example.com' }, { role: 'admin' });
		await registeredAgent(app);

		const res = await admin.get('/api/admin/users');
		expect(res.status).toBe(200);
		expect(res.body).toHaveLength(2);
		for (const user of res.body) expect(user).not.toHaveProperty('passwordHash');
	});
});

describe('contact form and stats', () => {
	it('stores a message from anyone', async () => {
		const res = await request(app)
			.post('/api/contact')
			.send({ name: 'Visitor', email: 'v@example.com', message: 'Hi there' });
		expect(res.status).toBe(201);
		expect(await mongoose.connection.db?.collection('contacts').countDocuments()).toBe(1);
	});

	it('counts members and posts', async () => {
		const agent = await registeredAgent(app);
		await agent.post('/api/posts').send({ title: 'One', content: 'x' });
		const res = await request(app).get('/api/stats');
		expect(res.body).toEqual({ members: 1, posts: 1 });
	});
});

describe('misc', () => {
	it('answers unknown API routes with a JSON 404', async () => {
		const res = await request(app).get('/api/nope');
		expect(res.status).toBe(404);
		expect(res.body.message).toBe('Not found.');
	});
});
