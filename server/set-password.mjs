// Usage: node set-password.mjs "<new password>"
import { load, save, hashPassword, passwordWeakness } from './db.mjs';

const password = process.argv[2];
const weakness = passwordWeakness(password);
if (weakness) {
  console.error(weakness);
  process.exit(1);
}
const db = load();
db.adminPasswordHash = hashPassword(password);
save();
console.log('Admin password updated.');
