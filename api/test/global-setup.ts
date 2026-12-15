/**
 * Gives the tests a MongoDB to talk to.
 *
 * - If TEST_MONGODB_URI is set (CI does this with a MongoDB service container),
 *   the tests use that server.
 * - Otherwise an in-memory MongoDB is started with mongodb-memory-server. The
 *   first run downloads a MongoDB binary (~100 MB) into ~/.cache.
 */
import type { TestProject } from 'vitest/node';

export default async function setup(project: TestProject) {
	if (process.env.TEST_MONGODB_URI) {
		project.provide('mongoUri', process.env.TEST_MONGODB_URI);
		return;
	}
	const { MongoMemoryServer } = await import('mongodb-memory-server');
	const mongo = await MongoMemoryServer.create();
	project.provide('mongoUri', mongo.getUri());
	return async () => {
		await mongo.stop();
	};
}

declare module 'vitest' {
	export interface ProvidedContext {
		mongoUri: string;
	}
}
