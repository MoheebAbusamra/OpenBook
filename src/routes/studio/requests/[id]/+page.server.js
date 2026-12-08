import { error, fail } from '@sveltejs/kit';
import * as B from '$lib/server/bookings.js';
import { needProvider } from '$lib/server/guard.js';

export const load = ({ locals, url, params }) => {
  const user = needProvider(locals, url);
  try { return { b: B.providerBooking(user, params.id) }; }
  catch (e) { if (e instanceof B.BookingError) error(404, e.message); throw e; }
};

const run = async ({ locals, url, params, request }, fn) => {
  const user = needProvider(locals, url);
  const f = await request.formData();
  try { fn(user, params.id, f); return { ok: true }; }
  catch (e) { if (e instanceof B.BookingError) return fail(400, { message: e.message }); throw e; }
};

export const actions = {
  accept: e => run(e, (u, id) => B.accept(u, id)),
  decline: e => run(e, (u, id, f) => B.decline(u, id, String(f.get('reason') || ''))),
  done: e => run(e, (u, id) => B.markDone(u, id, false)),
  noshow: e => run(e, (u, id) => B.markDone(u, id, true)),
  attended: e => run(e, (u, id) => B.answerReport(u, id, true)),
  missed: e => run(e, (u, id) => B.answerReport(u, id, false)),
  recap: e => run(e, (u, id, f) => B.addRecap(u, id, String(f.get('text') || ''))),
  demo: e => run(e, (u, id, f) => B.demo(u, id, String(f.get('step')))),
};
