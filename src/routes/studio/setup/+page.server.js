import { fail, redirect } from '@sveltejs/kit';
import { demoApprove, updateListing } from '$lib/server/studio.js';
import { readListing, PRESETS } from '$lib/server/listingForm.js';
import { needProvider } from '$lib/server/guard.js';

export const load = ({ parent }) => parent().then(({ o }) => {
  if (o.provider.status === 'live' || o.provider.status === 'hidden') redirect(303, '/studio');
  return { presets: Object.fromEntries(Object.entries(PRESETS).map(([k, v]) => [k, { label: v.label }])) };
});

export const actions = {
  step: async ({ locals, url, request }) => {
    const user = needProvider(locals, url);
    const f = await request.formData();
    const step = Number(f.get('step'));
    const out = updateListing(user, readListing(f), { advanceTo: step + 1 });
    if (out.errors) return fail(400, { errors: out.errors, step });
    redirect(303, '/studio/setup');
  },
  approve: ({ locals, url }) => {
    demoApprove(needProvider(locals, url));
    redirect(303, '/studio');
  },
};
