// Who may open which page. Signed out people only see log in and sign up, buyers never reach the studio,
// and providers stay in their studio plus a preview of their own public page.
const OPEN = ['/login', '/signup'];
const under = (path, base) => path === base || path.startsWith(base + '/');

export const homeFor = user => (user.role === 'provider' ? '/studio' : '/');

// Returns where to send this person instead, or null when the page is theirs to see
export function redirectFor(user, url) {
  const path = url.pathname;
  const open = OPEN.some(p => under(path, p));
  if (!user) return open ? null : `/login${path === '/' ? '' : `?next=${encodeURIComponent(path + url.search)}`}`;
  if (open) return homeFor(user);
  if (user.role === 'buyer' && under(path, '/studio')) return '/';
  if (user.role === 'provider' && !under(path, '/studio') && path !== `/p/${user.providerId}`) return '/studio';
  return null;
}
