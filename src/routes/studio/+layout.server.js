import { redirect } from '@sveltejs/kit';
import { overview } from '$lib/server/studio.js';
import { needProvider } from '$lib/server/guard.js';

export const load = ({ locals, url }) => {
  const user = needProvider(locals, url);
  const o = overview(user);
  const inSetup = url.pathname.startsWith('/studio/setup');
  if (['draft', 'review'].includes(o.provider.status) && !inSetup) redirect(303, '/studio/setup');
  return { o };
};
