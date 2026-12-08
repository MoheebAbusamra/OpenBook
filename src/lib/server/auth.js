// Accounts: passwords are salted and hashed with scrypt (built into Node), sessions are random tokens in an httpOnly cookie.
// Everything lives in the same JSON file as the rest of the data.
import crypto from 'node:crypto';
import { getDb, mutate, newId } from './store.js';
import { hashPassword } from './password.js';

export const COOKIE = 'ob_session';
const SESSION_DAYS = 14;


function passwordMatches(user, password) {
  const { hash } = hashPassword(password, user.salt);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(user.hash, 'hex'));
}

export const publicUser = u => u && ({ id: u.id, name: u.name, email: u.email, role: u.role, providerId: u.providerId || null });

export function userFromToken(token) {
  if (!token) return null;
  const db = getDb();
  const s = db.sessions[token];
  if (!s || new Date(s.expires) < new Date()) return null;
  return db.users.find(u => u.id === s.userId) || null;
}

function startSession(userId) {
  const token = crypto.randomBytes(24).toString('hex');
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  mutate(db => { db.sessions[token] = { userId, expires }; });
  return token;
}

export function setSessionCookie(cookies, token) {
  cookies.set(COOKIE, token, { path: '/', httpOnly: true, sameSite: 'lax', secure: false, maxAge: SESSION_DAYS * 86400 });
}

export function endSession(cookies) {
  const token = cookies.get(COOKIE);
  if (token) mutate(db => { delete db.sessions[token]; });
  cookies.delete(COOKIE, { path: '/' });
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function login({ email, password }) {
  const errors = {};
  if (!EMAIL.test(email)) errors.email = 'Enter the email you signed up with';
  if (!password) errors.password = 'Enter your password';
  if (Object.keys(errors).length) return { errors };
  const user = getDb().users.find(u => u.email === email.toLowerCase());
  if (!user || !passwordMatches(user, password)) return { errors: { form: 'That email and password do not match an account' } };
  return { user, token: startSession(user.id) };
}

export function signup({ name, email, password, role }) {
  const errors = {};
  const cleanName = (name || '').trim();
  if (cleanName.length < 2) errors.name = 'Enter your name';
  if (!EMAIL.test(email || '')) errors.email = 'Enter a valid email';
  if ((password || '').length < 8) errors.password = 'Use at least 8 characters';
  if (!['buyer', 'provider'].includes(role)) errors.role = 'Choose how you will use Open Book';
  const db = getDb();
  if (!errors.email && db.users.some(u => u.email === email.toLowerCase())) errors.email = 'An account with this email already exists';
  if (Object.keys(errors).length) return { errors };

  const { salt, hash } = hashPassword(password);
  const user = { id: newId('u'), name: cleanName, email: email.toLowerCase(), role, salt, hash, createdAt: new Date().toISOString() };
  mutate(d => {
    if (role === 'provider') {
      // A new provider starts with a draft listing that stays hidden until setup is done and the evidence is checked
      const providerId = newId('p');
      user.providerId = providerId;
      d.providers.push({
        id: providerId, userId: user.id, name: cleanName, gender: null, city: '', topic: null, headline: '', about: '',
        skills: [], languages: [], price: 300, evidence: [], meetingTool: 'Zoom', weeklyHours: [], payout: 'instapay',
        responseHours: 6, joinedAt: new Date().toISOString(), status: 'draft', setupStep: 1,
      });
    }
    d.users.push(user);
  });
  return { user, token: startSession(user.id) };
}
