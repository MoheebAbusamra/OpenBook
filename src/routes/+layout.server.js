import { redirect } from '@sveltejs/kit';
import { redirectFor } from '$lib/server/access.js';

export const load = ({ locals, url }) => {
  const to = redirectFor(locals.user, url);
  if (to) redirect(303, to);
  return { user: locals.user };
};
