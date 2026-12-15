/** Entry point: load config, connect to MongoDB, start listening. */
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { connectDb, disconnectDb } from './db.js';

const config = loadConfig();

await connectDb(config.mongoUri);
console.log('Connected to MongoDB');

const app = createApp(config);
const server = app.listen(config.port, () => {
	console.log(`Alumni Connect API listening on http://localhost:${config.port}`);
});

// Finish in-flight requests and close the database cleanly on Ctrl+C or a
// container stop, instead of dropping connections mid-request.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
	process.once(signal, () => {
		console.log(`${signal} received, shutting down`);
		server.close(() => {
			disconnectDb().finally(() => process.exit(0));
		});
	});
}
