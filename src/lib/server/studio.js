// Provider side: overview numbers, weekly payouts, the listing editor and the setup steps for new providers
import { getDb, mutate } from './store.js';
import { inStarterPeriod, quote, starterEndsAt } from '$lib/pricing.js';
import { providerBookings } from './bookings.js';
import { ratingOf } from './catalog.js';

export const MEETING_TOOLS = ['Zoom', 'Google Meet', 'Teams'];
export const LANGUAGES = ['Arabic', 'English', 'French', 'German'];
const isTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

export const providerOf = user => getDb().providers.find(p => p.id === user.providerId);

// Payouts go out every Thursday for sessions completed in the week before
function payoutDay(date) {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  do d.setDate(d.getDate() + 1); while (d.getDay() !== 4);
  return d;
}

export function overview(user) {
  const db = getDb();
  const p = providerOf(user);
  const bookings = providerBookings(user);
  const completed = bookings.filter(b => b.status === 'completed');
  const lastCompletedAt = b => b.history.findLast(h => h.status === 'completed')?.at || b.startsAt;

  const weeks = new Map();
  for (const b of completed) {
    const key = payoutDay(lastCompletedAt(b)).toISOString();
    const w = weeks.get(key) || { date: key, sessions: 0, gross: 0, commission: 0, net: 0 };
    w.sessions += 1; w.gross += b.quote.price; w.commission += b.quote.commission; w.net += b.quote.providerReceives;
    weeks.set(key, w);
  }
  const payouts = [...weeks.values()].sort((a, b) => b.date.localeCompare(a.date)).map(w => ({ ...w, paid: new Date(w.date) < new Date() }));

  return {
    provider: {
      id: p.id, name: p.name, headline: p.headline, about: p.about, topic: p.topic, price: p.price, skills: p.skills,
      languages: p.languages, meetingTool: p.meetingTool, weeklyHours: p.weeklyHours, payout: p.payout, gender: p.gender,
      city: p.city, evidence: p.evidence, status: p.status, setupStep: p.setupStep, joinedAt: p.joinedAt, ...ratingOf(p.id, db.reviews),
    },
    starter: { active: inStarterPeriod(p.joinedAt), endsAt: starterEndsAt(p.joinedAt).toISOString() },
    quotes: { marketplace: quote(p.price), ownLink: quote(p.price, { starter: inStarterPeriod(p.joinedAt) }) },
    bookings,
    counts: {
      requests: bookings.filter(b => b.status === 'requested').length,
      upcoming: bookings.filter(b => ['accepted', 'held'].includes(b.status) && !b.ended).length,
      attention: bookings.filter(b => b.status === 'reported' || (b.status === 'held' && b.started)).length,
      completed: completed.length,
    },
    payouts,
    nextPayout: payouts.find(w => !w.paid) || null,
    totalNet: completed.reduce((s, b) => s + b.quote.providerReceives, 0),
    shelves: db.shelves,
  };
}

function validate(body) {
  const errors = {};
  const out = {};
  const has = k => body[k] !== undefined && body[k] !== null;
  if (has('headline')) { const v = String(body.headline).trim(); if (v.length < 8) errors.headline = 'At least 8 characters'; else out.headline = v.slice(0, 70); }
  if (has('about')) { const v = String(body.about).trim(); if (v.length < 30) errors.about = 'At least 30 characters'; else out.about = v.slice(0, 500); }
  if (has('city')) out.city = String(body.city).trim().slice(0, 40);
  if (has('topic')) { if (!getDb().shelves.some(s => s.key === body.topic)) errors.topic = 'Choose a shelf'; else out.topic = body.topic; }
  if (has('gender')) out.gender = ['woman', 'man'].includes(body.gender) ? body.gender : null;
  if (has('price')) { const v = Number(body.price); if (!(v >= 100 && v <= 2000)) errors.price = 'Between EGP 100 and 2,000'; else out.price = Math.round(v); }
  if (has('meetingTool')) { if (!MEETING_TOOLS.includes(body.meetingTool)) errors.meetingTool = 'Choose a meeting tool'; else out.meetingTool = body.meetingTool; }
  if (has('payout')) { if (!['instapay', 'bank'].includes(body.payout)) errors.payout = 'Choose InstaPay or bank'; else out.payout = body.payout; }
  if (has('languages')) { const v = [].concat(body.languages).filter(l => LANGUAGES.includes(l)); if (!v.length) errors.languages = 'Pick at least one language'; else out.languages = v; }
  if (has('skills')) { const v = [].concat(body.skills).map(s => String(s).trim()).filter(Boolean).slice(0, 6); if (!v.length) errors.skills = 'Add at least one skill'; else out.skills = v; }
  if (has('evidence')) { const v = [].concat(body.evidence).map(s => String(s).trim()).filter(Boolean).slice(0, 4); if (!v.length) errors.evidence = 'Add at least one piece of evidence'; else out.evidence = v; }
  if (has('weeklyHours')) {
    const v = [].concat(body.weeklyHours);
    const ok = v.every(h => Number.isInteger(h.day) && h.day >= 0 && h.day <= 6 && isTime(h.from) && isTime(h.to) && h.from < h.to);
    if (!ok) errors.weeklyHours = 'Each block needs a start before its end'; else if (!v.length) errors.weeklyHours = 'Add at least one block of hours'; else out.weeklyHours = v;
  }
  return { errors, out };
}

export function updateListing(user, body, { advanceTo } = {}) {
  const { errors, out } = validate(body);
  if (Object.keys(errors).length) return { errors };
  mutate(db => {
    const p = db.providers.find(x => x.id === user.providerId);
    if (out.evidence) {
      // new or changed evidence waits for the support desk to check it
      const before = new Map(p.evidence.map(e => [e.label, e.checked]));
      out.evidence = out.evidence.map(label => ({ label, checked: before.get(label) || false }));
    }
    Object.assign(p, out);
    if (advanceTo && p.setupStep < advanceTo) p.setupStep = advanceTo;
    if (advanceTo === 5 && p.status === 'draft') p.status = 'review';
  });
  return { ok: true };
}

export function setVisible(user, visible) {
  mutate(db => {
    const p = db.providers.find(x => x.id === user.providerId);
    if (p.status === 'live' && !visible) p.status = 'hidden';
    else if (p.status === 'hidden' && visible) p.status = 'live';
  });
}

// Demo only: stands in for the support agent who checks evidence before a new listing goes live (plan 9.1)
export function demoApprove(user) {
  mutate(db => {
    const p = db.providers.find(x => x.id === user.providerId);
    if (p.status !== 'review') return;
    p.evidence = p.evidence.map(e => ({ ...e, checked: true }));
    p.status = 'live';
  });
}
