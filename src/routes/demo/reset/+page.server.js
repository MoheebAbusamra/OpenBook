// Demo helper behind the footer button: restores the seed data
import { redirect } from '@sveltejs/kit';
import { resetDb } from '$lib/server/store.js';

export const load = () => redirect(303, '/');
export const actions = {
  default: ({ request }) => { resetDb(); redirect(303, new URL(request.headers.get('referer') || '/').pathname); },
};
