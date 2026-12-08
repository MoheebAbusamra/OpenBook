import { fail } from '@sveltejs/kit';
import { setVisible, updateListing } from '$lib/server/studio.js';
import { readListing } from '$lib/server/listingForm.js';
import { needProvider } from '$lib/server/guard.js';

export const actions = {
  save: async ({ locals, url, request }) => {
    const out = updateListing(needProvider(locals, url), readListing(await request.formData()));
    return out.errors ? fail(400, { errors: out.errors }) : { saved: true };
  },
  visible: async ({ locals, url, request }) => {
    setVisible(needProvider(locals, url), (await request.formData()).get('visible') === '1');
    return { toggled: true };
  },
};
