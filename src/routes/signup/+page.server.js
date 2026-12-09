import { fail, redirect } from '@sveltejs/kit';
import { setSessionCookie, signup, login } from '$lib/server/auth.js';

export const load = ({ url }) => {
  const role = url.searchParams.get('role');
  return { role: ['buyer', 'provider'].includes(role) ? role : null, next: url.searchParams.get('next') || '' };
};

export const actions = {
  default: async ({ request, cookies }) => {
    const f = await request.formData();
    const values = { name: String(f.get('name') || ''), email: String(f.get('email') || '').trim(), password: String(f.get('password') || ''), role: String(f.get('role') || '') };
    const out = signup(values);
    if (out.errors) return fail(400, { errors: out.errors, name: values.name, email: values.email, role: values.role });
    const session = login({ email: values.email, password: values.password });
    setSessionCookie(cookies, session.token);
    const next = String(f.get('next') || '');
    redirect(303, values.role === 'provider' ? '/studio/setup' : next.startsWith('/') && !next.startsWith('//') ? next : '/');
  },
};
