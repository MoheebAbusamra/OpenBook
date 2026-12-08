// Reads the session cookie on every request and puts the signed in user on event.locals
import { COOKIE, publicUser, userFromToken } from '$lib/server/auth.js';

export async function handle({ event, resolve }) {
  event.locals.user = publicUser(userFromToken(event.cookies.get(COOKIE)));
  return resolve(event);
}
