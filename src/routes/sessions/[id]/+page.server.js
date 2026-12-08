import { error, fail } from '@sveltejs/kit';
import * as B from '$lib/server/bookings.js';
import { needBuyer } from '$lib/server/guard.js';

export const load = ({ locals, url, params }) => {
  const user = needBuyer(locals, url);
  try { return { b: B.buyerBooking(user, params.id), sent: url.searchParams.has('sent') }; }
  catch (e) { if (e instanceof B.BookingError) error(404, e.message); throw e; }
};

const run = async ({ locals, url, params, request }, fn) => {
  const user = needBuyer(locals, url);
  const f = await request.formData();
  try { fn(user, params.id, f); return { ok: true }; }
  catch (e) { if (e instanceof B.BookingError) return fail(400, { message: e.message }); throw e; }
};

export const actions = {
  pay: e => run(e, (u, id, f) => B.pay(u, id, String(f.get('method') || ''))),
  cancel: e => run(e, (u, id) => B.cancel(u, id)),
  report: e => run(e, (u, id) => B.reportNoShow(u, id)),
  review: e => run(e, (u, id, f) => B.review(u, id, { rating: Number(f.get('rating')), text: String(f.get('text') || '') })),
  demo: e => run(e, (u, id, f) => B.demo(u, id, String(f.get('step')))),
};
