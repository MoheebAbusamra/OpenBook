import { redirect } from '@sveltejs/kit';
import { endSession } from '$lib/server/auth.js';

export const load = () => redirect(303, '/');
export const actions = {
  default: ({ cookies }) => { endSession(cookies); redirect(303, '/'); },
};
