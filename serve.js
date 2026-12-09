// Runs the built app with plain Node (npm start). Not used on Vercel, which runs its own functions.
// ORIGIN must match the public address, or SvelteKit refuses form posts (log in, booking) as cross site.
// On Render it is taken from RENDER_EXTERNAL_URL automatically. Elsewhere set ORIGIN yourself.
process.env.PORT ||= '3000';
process.env.ORIGIN ||= process.env.RENDER_EXTERNAL_URL || `http://localhost:${process.env.PORT}`;
await import('./build/index.js');
