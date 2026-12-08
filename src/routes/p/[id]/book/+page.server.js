import { error, fail, redirect } from '@sveltejs/kit';
import { provider, priceFor } from '$lib/server/catalog.js';
import { BookingError, create } from '$lib/server/bookings.js';
import { needBuyer } from '$lib/server/guard.js';

export const load = ({ params, url, locals }) => {
  needBuyer(locals, url);
  const p = provider(params.id);
  if (!p) error(404, 'This person is not on the shelves right now');
  const ownLink = url.searchParams.get('ref') === 'own';
  return { p, ownLink, quote: priceFor(p, ownLink) };
};

export const actions = {
  default: async ({ request, params, locals, url }) => {
    const user = needBuyer(locals, url);
    const f = await request.formData();
    const question = String(f.get('question') || '').trim();
    const startsAt = String(f.get('startsAt') || '');
    if (!startsAt) return fail(400, { message: 'Pick a time first', question });
    if (question.length < 20) return fail(400, { message: 'Write at least a couple of sentences so they can prepare', question });
    let id;
    try {
      id = create(user, { providerId: params.id, startsAt, question, ownLink: f.get('ownLink') === '1' });
    } catch (e) {
      if (e instanceof BookingError) return fail(400, { message: e.message, question });
      throw e;
    }
    redirect(303, `/sessions/${id}?sent=1`);
  },
};
