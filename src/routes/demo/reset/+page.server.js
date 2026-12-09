// Demo helper behind the Reset all demo data button: restores the seed data
import { redirect } from '@sveltejs/kit';
import { resetDb } from '$lib/server/store.js';

export const load = () => redirect(303, '/');
export const actions = {
  default: () => { resetDb(); redirect(303, '/'); },
};
