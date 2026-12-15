/**
 * Gives an existing member the admin role.
 *
 *   pnpm --filter @alumni-connect/api make-admin someone@example.com
 *
 * This replaces the old hard-coded "admin/admin" login: admins are now normal
 * accounts with role "admin", and the server checks the role on every request.
 */
import { loadConfig } from '../config.js';
import { connectDb, disconnectDb } from '../db.js';
import { User } from '../models/user.js';

const email = process.argv[2]?.toLowerCase();
if (!email) {
	console.error('Usage: pnpm make-admin <email>');
	process.exit(1);
}

await connectDb(loadConfig().mongoUri);
const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { returnDocument: 'after' });
await disconnectDb();

if (!user) {
	console.error(`No member found with email ${email}. Register first, then run this again.`);
	process.exit(1);
}
console.log(`${user.username} <${user.email}> is now an admin.`);
