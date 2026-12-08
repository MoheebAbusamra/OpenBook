// The life of a booking, following the business plan (2.4, 9.1):
//   requested  the buyer sent a question for a slot. The provider has 12 hours to accept or decline.
//   accepted   nothing is charged yet. The buyer pays to confirm.
//   held       paid. The gateway holds the money and the meeting link is shared.
//   reported   after the start time the buyer reported a no show. If the provider does not answer in 24 hours, the refund is automatic.
//   support    the provider says they attended. The support desk checks both sides.
//   completed  money released to the provider, paid out weekly. A buyer no show still counts as completed.
//   refunded   money back to the buyer in full, fee included.
//   declined   the provider passed. The buyer sees three alternatives.
//   expired    no answer in 12 hours. Nothing charged.
//   cancelled  the buyer cancelled before paying.
import { getDb, mutate, newId } from './store.js';
import { ACCEPT_HOURS, FREE_CANCEL_HOURS, REPORT_HOURS, SESSION_MINUTES, inStarterPeriod, quote } from '$lib/pricing.js';
import { BUSY, openSlots, ratingOf } from './catalog.js';

const HOUR = 3600000;
export const METHODS = ['card', 'applepay', 'wallet', 'instapay', 'fawry'];
const HOSTS = { Zoom: 'https://zoom.us/j/', 'Google Meet': 'https://meet.google.com/', Teams: 'https://teams.microsoft.com/l/meetup/' };

// Questions Open Book does not take (plan 2.4)
const OUT_OF_SCOPE = [
  { words: ['diagnos', 'prescri', 'medication', 'symptom'], why: 'medical advice' },
  { words: ['lawsuit', 'legal advice', 'sue '], why: 'legal advice' },
  { words: ['which stock', 'invest my', 'crypto to buy'], why: 'financial advice' },
  { words: ['therapy', 'depress', 'self harm', 'suicid'], why: 'therapy' },
  { words: ['exam answers', 'do my exam', 'take my exam', 'during the exam'], why: 'exam help' },
];
export const scopeCheck = q => OUT_OF_SCOPE.find(r => r.words.some(w => ` ${q.toLowerCase()} `.includes(w)))?.why || null;

export class BookingError extends Error {}
const fail = msg => { throw new BookingError(msg); };

const endOf = b => new Date(b.startsAt).getTime() + SESSION_MINUTES * 60000;
const started = b => Date.now() >= new Date(b.startsAt).getTime();
const move = (b, status, extra = {}) => { Object.assign(b, extra, { status }); b.history.push({ status, at: new Date().toISOString() }); };

// Time based rules run whenever bookings are read, so the demo needs no background jobs
function sweep(db) {
  const now = Date.now();
  let changed = false;
  for (const b of db.bookings) {
    if (b.status === 'requested' && b.expiresAt && new Date(b.expiresAt).getTime() < now) {
      b.status = 'expired'; b.history.push({ status: 'expired', at: b.expiresAt }); changed = true;
    } else if (b.status === 'held' && endOf(b) + REPORT_HOURS * HOUR < now) {
      // nobody reported a problem within a day of the session, so the money is released
      b.status = 'completed'; b.history.push({ status: 'completed', at: new Date(endOf(b) + REPORT_HOURS * HOUR).toISOString() }); changed = true;
    } else if (b.status === 'reported' && new Date(b.reportDeadline).getTime() < now) {
      b.status = 'refunded'; b.refundReason = 'no_show'; b.history.push({ status: 'refunded', at: b.reportDeadline }); changed = true;
    }
  }
  return changed;
}

function load() {
  const db = getDb();
  if (sweep(db)) mutate(() => {});
  return db;
}

function find(db, id) {
  const b = db.bookings.find(x => x.id === id);
  if (!b) fail('This booking does not exist');
  return b;
}

const asBuyer = (db, user, id) => { const b = find(db, id); if (b.buyerId !== user.id) fail('This booking belongs to someone else'); return b; };
const asProvider = (db, user, id) => { const b = find(db, id); if (b.providerId !== user.providerId) fail('This request belongs to someone else'); return b; };

function alternatives(db, b) {
  const p = db.providers.find(x => x.id === b.providerId);
  return db.providers
    .filter(x => x.status === 'live' && x.id !== p.id && x.topic === p.topic)
    .map(x => ({ x, slots: openSlots(x, db.bookings), ...ratingOf(x.id, db.reviews) }))
    .filter(a => a.slots.length)
    .sort((a, c) => (c.rating || 0) - (a.rating || 0))
    .slice(0, 3)
    .map(({ x, slots, rating }) => ({ id: x.id, name: x.name, headline: x.headline, price: x.price, rating, nextSlot: slots[0] }));
}

function base(db, b) {
  const p = db.providers.find(x => x.id === b.providerId);
  const buyer = db.users.find(u => u.id === b.buyerId);
  return {
    id: b.id, status: b.status, startsAt: b.startsAt, endsAt: new Date(endOf(b)).toISOString(), createdAt: b.createdAt,
    expiresAt: b.expiresAt || null, reportDeadline: b.reportDeadline || null, question: b.question, ownLink: b.ownLink,
    paymentMethod: b.paymentMethod, buyerNoShow: Boolean(b.buyerNoShow), declineReason: b.declineReason || null,
    refundReason: b.refundReason || null, review: b.review, recap: b.recap, history: b.history,
    started: started(b), ended: Date.now() >= endOf(b),
    quote: quote(b.price, { starter: b.starter }),
    provider: { id: p.id, name: p.name, headline: p.headline, meetingTool: p.meetingTool, topic: p.topic },
    buyer: { id: buyer.id, name: buyer.name },
  };
}

// What the buyer sees: their slip, what they pay, what to do next
export function forBuyer(db, b) {
  const v = base(db, b);
  return {
    ...v,
    meetingLink: ['held', 'reported', 'support', 'completed'].includes(b.status) ? b.meetingLink : null,
    canCancelFree: b.status === 'held' && new Date(b.startsAt).getTime() - Date.now() >= FREE_CANCEL_HOURS * HOUR,
    alternatives: ['declined', 'expired'].includes(b.status) ? alternatives(db, b) : [],
  };
}

// What the provider sees: the request, what they earn, what to do next
export function forProvider(db, b) {
  return { ...base(db, b), meetingLink: ['held', 'reported', 'support', 'completed'].includes(b.status) ? b.meetingLink : null };
}

export function buyerBookings(user) {
  const db = load();
  return db.bookings.filter(b => b.buyerId === user.id).sort((a, c) => c.startsAt.localeCompare(a.startsAt)).map(b => forBuyer(db, b));
}

export function providerBookings(user) {
  const db = load();
  return db.bookings.filter(b => b.providerId === user.providerId).sort((a, c) => a.startsAt.localeCompare(c.startsAt)).map(b => forProvider(db, b));
}

export function buyerBooking(user, id) { const db = load(); return forBuyer(db, asBuyer(db, user, id)); }
export function providerBooking(user, id) { const db = load(); return forProvider(db, asProvider(db, user, id)); }

export function create(user, { providerId, startsAt, question, ownLink }) {
  const db = load();
  const p = db.providers.find(x => x.id === providerId && x.status === 'live');
  if (!p) fail('This provider is not taking bookings');
  const why = scopeCheck(question);
  if (why) fail(`Open Book does not take ${why}. Please ask a licensed professional.`);
  const at = new Date(startsAt).toISOString();
  if (!openSlots(p, db.bookings).includes(at)) fail('That time was just taken. Pick another one.');
  if (db.bookings.some(b => b.buyerId === user.id && BUSY.includes(b.status) && b.startsAt === at)) fail('You already have a session at that time');
  const now = Date.now();
  const booking = {
    id: newId('b'), buyerId: user.id, providerId: p.id, startsAt: at, price: p.price, question: question.trim(),
    ownLink: Boolean(ownLink), starter: Boolean(ownLink) && inStarterPeriod(p.joinedAt),
    status: 'requested', createdAt: new Date(now).toISOString(),
    expiresAt: new Date(Math.min(now + ACCEPT_HOURS * HOUR, new Date(at).getTime() - HOUR)).toISOString(),
    meetingLink: `${HOSTS[p.meetingTool] || HOSTS.Zoom}ob${Math.random().toString(36).slice(2, 10)}`,
    paymentMethod: null, review: null, recap: null, history: [{ status: 'requested', at: new Date(now).toISOString() }],
  };
  mutate(d => { d.bookings.push(booking); });
  return booking.id;
}

// ---------------------------------------------------------------- buyer actions
export function pay(user, id, method) {
  if (!METHODS.includes(method)) fail('Choose how you want to pay');
  const db = load(); const b = asBuyer(db, user, id);
  if (b.status !== 'accepted') fail('Payment opens once the provider accepts');
  mutate(() => move(b, 'held', { paymentMethod: method }));
}

export function cancel(user, id) {
  const db = load(); const b = asBuyer(db, user, id);
  if (['requested', 'accepted'].includes(b.status)) return mutate(() => move(b, 'cancelled'));
  if (b.status === 'held' && new Date(b.startsAt).getTime() - Date.now() >= FREE_CANCEL_HOURS * HOUR) {
    return mutate(() => move(b, 'refunded', { refundReason: 'cancelled' }));
  }
  fail('Paid sessions can be cancelled for a full refund up to 24 hours before they start');
}

export function reportNoShow(user, id) {
  const db = load(); const b = asBuyer(db, user, id);
  if (b.status !== 'held' || !started(b)) fail('You can report a no show once the session time has started');
  mutate(() => move(b, 'reported', { reportDeadline: new Date(Date.now() + REPORT_HOURS * HOUR).toISOString() }));
}

export function review(user, id, { rating, text }) {
  const db = load(); const b = asBuyer(db, user, id);
  if (b.status !== 'completed' || b.buyerNoShow) fail('Reviews open after a session you attended');
  if (b.review) fail('You already reviewed this session');
  if (!(rating >= 1 && rating <= 5)) fail('Choose from one to five stars');
  if (text.trim().length < 10) fail('Write a little more about what changed');
  const [first, last = ''] = user.name.split(' ');
  mutate(d => {
    b.review = { rating, text: text.trim().slice(0, 400) };
    d.reviews.push({ id: newId('r'), providerId: b.providerId, author: `${first} ${last[0] || ''}.`.trim(), rating, text: b.review.text, createdAt: new Date().toISOString(), bookingId: b.id });
  });
}

// ---------------------------------------------------------------- provider actions
export function accept(user, id) {
  const db = load(); const b = asProvider(db, user, id);
  if (b.status !== 'requested') fail('This request is no longer waiting for an answer');
  mutate(() => move(b, 'accepted'));
}

export function decline(user, id, reason) {
  const db = load(); const b = asProvider(db, user, id);
  if (b.status !== 'requested') fail('This request is no longer waiting for an answer');
  mutate(() => move(b, 'declined', { declineReason: reason || 'Outside my experience' }));
}

export function markDone(user, id, buyerNoShow = false) {
  const db = load(); const b = asProvider(db, user, id);
  if (b.status !== 'held' || !started(b)) fail('You can close a session once its time has started');
  mutate(() => move(b, 'completed', { buyerNoShow }));
}

export function answerReport(user, id, attended) {
  const db = load(); const b = asProvider(db, user, id);
  if (b.status !== 'reported') fail('There is no report to answer');
  mutate(() => (attended ? move(b, 'support') : move(b, 'refunded', { refundReason: 'no_show' })));
}

export function addRecap(user, id, text) {
  const db = load(); const b = asProvider(db, user, id);
  if (b.status !== 'completed' || b.buyerNoShow) fail('A recap can follow a session that took place');
  if (text.trim().length < 10) fail('Write at least a sentence');
  mutate(() => { b.recap = text.trim().slice(0, 600); });
}

// ---------------------------------------------------------------- demo only: move time instead of waiting
export function demo(user, id, step) {
  const db = load(); const b = find(db, id);
  if (b.buyerId !== user.id && b.providerId !== user.providerId) fail('This booking belongs to someone else');
  mutate(() => {
    if (step === 'to_session' && ['held', 'accepted'].includes(b.status)) {
      b.startsAt = new Date(Date.now() - 40 * 60000).toISOString(); // the session started 40 minutes ago and has ended
    } else if (step === 'next_day') {
      if (b.status === 'reported') b.reportDeadline = new Date(Date.now() - 60000).toISOString();
      if (b.status === 'held') b.startsAt = new Date(Date.now() - (REPORT_HOURS + 1) * HOUR).toISOString();
      if (b.status === 'requested') b.expiresAt = new Date(Date.now() - 60000).toISOString();
    } else if (step === 'support_release' && b.status === 'support') {
      move(b, 'completed');
    } else if (step === 'support_refund' && b.status === 'support') {
      move(b, 'refunded', { refundReason: 'no_show' });
    }
  });
  load();
}
