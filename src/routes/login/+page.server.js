import { fail, redirect } from '@sveltejs/kit';
import { login, setSessionCookie } from '$lib/server/auth.js';

const home = (user, next) => (user.role === 'provider' ? '/studio' : next && next.startsWith('/') && !next.startsWith('//') ? next : '/sessions');

export const load = ({ locals, url }) => {
  if (locals.user) redirect(303, home(locals.user, url.searchParams.get('next')));
  return { next: url.searchParams.get('next') || '' };
};

export const actions = {
  default: async ({ request, cookies }) => {
    const f = await request.formData();
    const email = String(f.get('email') || '').trim();
    const out = login({ email, password: String(f.get('password') || '') });
    if (out.errors) return fail(400, { errors: out.errors, email });
    setSessionCookie(cookies, out.token);
    redirect(303, home(out.user, String(f.get('next') || '')));
  },
};
