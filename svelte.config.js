import nodeAdapter from '@sveltejs/adapter-node';
import vercelAdapter from '@sveltejs/adapter-vercel';

// On Vercel the build uses Vercel's adapter (Vercel sets VERCEL=1 while building). Everywhere else it builds a plain Node server.
const adapter = process.env.VERCEL ? vercelAdapter({ runtime: 'nodejs22.x' }) : nodeAdapter();

export default { kit: { adapter } };
