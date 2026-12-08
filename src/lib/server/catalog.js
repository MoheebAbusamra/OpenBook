// Browsing: shelves, provider search, open 30 minute slots, one provider with reviews
import { getDb } from './store.js';
import { inStarterPeriod, quote, SESSION_MINUTES } from '$lib/pricing.js';

const DAY = 86400000;
const LEAD_HOURS = 3; // a slot must leave the provider time to read and accept
export const BUSY = ['requested', 'accepted', 'held', 'reported', 'support', 'completed'];
const minutes = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

export function ratingOf(providerId, reviews) {
  const mine = reviews.filter(r => r.providerId === providerId);
  if (!mine.length) return { rating: null, reviewCount: 0 };
  return { rating: Math.round((mine.reduce((s, r) => s + r.rating, 0) / mine.length) * 10) / 10, reviewCount: mine.length };
}

export function openSlots(provider, bookings, days = 14, now = new Date()) {
  const taken = new Set(bookings.filter(b => b.providerId === provider.id && BUSY.includes(b.status)).map(b => new Date(b.startsAt).getTime()));
  const earliest = now.getTime() + LEAD_HOURS * 3600000;
  const slots = [];
  for (let i = 0; i < days; i++) {
    const day = new Date(now.getTime() + i * DAY);
    for (const w of provider.weeklyHours.filter(x => x.day === day.getDay())) {
      for (let m = minutes(w.from); m + SESSION_MINUTES <= minutes(w.to); m += SESSION_MINUTES) {
        const start = new Date(day);
        start.setHours(Math.floor(m / 60), m % 60, 0, 0);
        if (start.getTime() >= earliest && !taken.has(start.getTime())) slots.push(start.toISOString());
      }
    }
  }
  return slots.sort();
}

function card(p, db) {
  const slots = openSlots(p, db.bookings);
  return {
    id: p.id, name: p.name, gender: p.gender, city: p.city, topic: p.topic, headline: p.headline,
    skills: p.skills, languages: p.languages, price: p.price, evidence: p.evidence, meetingTool: p.meetingTool,
    responseHours: p.responseHours, ...ratingOf(p.id, db.reviews), nextSlot: slots[0] || null,
    evenings: p.weeklyHours.some(h => minutes(h.to) > 20 * 60),
    weekends: p.weeklyHours.some(h => h.day === 5 || h.day === 6),
  };
}

export function shelves() {
  const db = getDb();
  return db.shelves.map(s => ({ ...s, count: db.providers.filter(p => p.status === 'live' && p.topic === s.key).length }));
}

export function search(q = {}) {
  const db = getDb();
  const text = (q.q || '').trim().toLowerCase();
  let list = db.providers.filter(p => p.status === 'live').map(p => card(p, db));
  if (text) list = list.filter(p => [p.name, p.headline, p.city, ...p.skills].join(' ').toLowerCase().includes(text));
  if (q.topic) list = list.filter(p => p.topic === q.topic);
  if (q.language) list = list.filter(p => p.languages.includes(q.language));
  if (q.gender) list = list.filter(p => p.gender === q.gender);
  if (q.max) list = list.filter(p => p.price <= Number(q.max));
  if (q.when === 'evenings') list = list.filter(p => p.evenings);
  if (q.when === 'weekends') list = list.filter(p => p.weekends);
  const sorts = {
    price: (a, b) => a.price - b.price,
    rating: (a, b) => (b.rating || 0) - (a.rating || 0) || b.reviewCount - a.reviewCount,
    soonest: (a, b) => (a.nextSlot || 'z').localeCompare(b.nextSlot || 'z'),
    // Reviews first, then availability. Gender is a buyer filter only and never a ranking factor (plan 9.6).
    best: (a, b) => (b.rating || 0) * Math.log(1 + b.reviewCount) - (a.rating || 0) * Math.log(1 + a.reviewCount) || (a.nextSlot || 'z').localeCompare(b.nextSlot || 'z'),
  };
  return list.sort(sorts[q.sort] || sorts.best);
}

export function provider(id) {
  const db = getDb();
  const p = db.providers.find(x => x.id === id && x.status === 'live');
  if (!p) return null;
  return {
    ...card(p, db),
    about: p.about,
    weeklyHours: p.weeklyHours,
    joinedAt: p.joinedAt,
    starter: inStarterPeriod(p.joinedAt),
    slots: openSlots(p, db.bookings),
    reviews: db.reviews.filter(r => r.providerId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  };
}

// The price a buyer pays never changes with the commission. The starter rate only changes the provider's share.
export const priceFor = (p, ownLink) => quote(p.price, { starter: Boolean(ownLink) && inStarterPeriod(p.joinedAt) });
