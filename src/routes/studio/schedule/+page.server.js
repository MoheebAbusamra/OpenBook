import { fail } from '@sveltejs/kit';
import { updateListing } from '$lib/server/studio.js';
import { needProvider } from '$lib/server/guard.js';

export const actions = {
  default: async ({ locals, url, request }) => {
    const user = needProvider(locals, url);
    let weeklyHours;
    try { weeklyHours = JSON.parse(String((await request.formData()).get('hours') || '[]')); } catch { return fail(400, { message: 'Could not read the hours' }); }
    const out = updateListing(user, { weeklyHours });
    if (out.errors) return fail(400, { message: out.errors.weeklyHours });
    return { saved: true };
  },
};
