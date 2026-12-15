import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { registeredAgent, setupTestApp, validMember } from './helpers.js';

const app = setupTestApp('auth-tests');

describe('register', () => {
	it('creates a member, logs them in, and never returns the password hash', async () => {
		const agent = request.agent(app);
		const res = await agent.post('/api/auth/register').send(validMember);

		expect(res.status).toBe(201);
		expect(res.body).toMatchObject({ email: validMember.email, username: 'Asha Rao', role: 'member' });
		expect(res.body.id).toBeTypeOf('string');
		expect(res.body).not.toHaveProperty('passwordHash');
		expect(res.body).not.toHaveProperty('password');
		expect(res.headers['set-cookie']?.[0]).toMatch(/ac\.sid=.*HttpOnly/i);

		const me = await agent.get('/api/auth/me');
		expect(me.status).toBe(200);
		expect(me.body.email).toBe(validMember.email);
	});

	it('rejects a duplicate email with 409', async () => {
		await registeredAgent(app);
		const res = await request(app)
			.post('/api/auth/register')
			.send({ ...validMember, email: 'ASHA@example.com' });
		expect(res.status).toBe(409);
	});

	it('explains which fields are wrong', async () => {
		const res = await request(app)
			.post('/api/auth/register')
			.send({ ...validMember, email: 'not-an-email', password: 'short' });
		expect(res.status).toBe(400);
		expect(Object.keys(res.body.errors)).toEqual(expect.arrayContaining(['email', 'password']));
	});

	it('ignores a role sent by the client', async () => {
		const res = await request(app)
			.post('/api/auth/register')
			.send({ ...validMember, role: 'admin' });
		expect(res.status).toBe(201);
		expect(res.body.role).toBe('member');
	});
});

describe('login and logout', () => {
	it('logs in with the right password and out again', async () => {
		await registeredAgent(app);
		const agent = request.agent(app);

		const login = await agent
			.post('/api/auth/login')
			.send({ email: validMember.email, password: validMember.password });
		expect(login.status).toBe(200);
		expect(login.body).not.toHaveProperty('passwordHash');

		expect((await agent.get('/api/auth/me')).status).toBe(200);
		expect((await agent.post('/api/auth/logout')).status).toBe(204);
		expect((await agent.get('/api/auth/me')).status).toBe(401);
	});

	it('gives the same answer for a wrong password and an unknown email', async () => {
		await registeredAgent(app);
		const wrongPassword = await request(app)
			.post('/api/auth/login')
			.send({ email: validMember.email, password: 'nope-nope-nope' });
		const unknownEmail = await request(app)
			.post('/api/auth/login')
			.send({ email: 'nobody@example.com', password: 'nope-nope-nope' });

		expect(wrongPassword.status).toBe(401);
		expect(unknownEmail.status).toBe(401);
		expect(wrongPassword.body).toEqual(unknownEmail.body);
	});
});
