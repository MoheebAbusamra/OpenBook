// Route guards: each role only reaches its own side of the product
import { error, fail, redirect } from '@sveltejs/kit';
import { BookingError } from './bookings.js';

export function needBuyer(locals, url) {
  if (!locals.user) redirect(303, `/login?next=${encodeURIComponent(url.pathname + url.search)}`);
  if (locals.user.role !== 'buyer') redirect(303, '/studio');
  return locals.user;
}

export function needProvider(locals, url) {
  if (!locals.user) redirect(303, `/login?next=${encodeURIComponent(url.pathname)}`);
  if (locals.user.role !== 'provider') error(403, 'The studio is for providers. You are signed in as a buyer.');
  return locals.user;
}

// Runs an action and turns rule breaks into a message the page can show
export function attempt(fn) {
  try { return fn(); } catch (e) { if (e instanceof BookingError) return fail(400, { message: e.message }); throw e; }
}
