import { redirect } from '@sveltejs/kit';
import { redirectFor } from '$lib/server/access.js';

export const load = ({ locals, url, route }) => {
  // An address that matches no page gets the 404 page for everyone, signed in or not
  const to = route.id ? redirectFor(locals.user, url) : null;
  if (to) redirect(303, to);
  return { user: locals.user };
};
