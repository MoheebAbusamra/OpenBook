// Reads the session cookie on every request. Page access is decided in the root layout (see lib/server/access.js),
// and form posts from signed out visitors are refused here.
import { COOKIE, publicUser, userFromToken } from '$lib/server/auth.js';

const POST_OK = ['/login', '/signup', '/logout', '/demo/reset'];

export async function handle({ event, resolve }) {
  const user = (event.locals.user = publicUser(userFromToken(event.cookies.get(COOKIE))));
  const path = event.url.pathname;
  if (!user && event.request.method !== 'GET' && !POST_OK.some(p => path.startsWith(p))) {
    return new Response('Please log in first', { status: 401 });
  }
  return resolve(event);
}
