// npm run reset-data: delete data/db.json so the next start rebuilds it from the seed with fresh dates
import fs from 'node:fs';

fs.rmSync('data/db.json', { force: true });
console.log('Demo data reset. It is rebuilt from the seed the next time the app starts.');
