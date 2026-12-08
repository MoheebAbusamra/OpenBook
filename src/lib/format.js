// Formatting helpers used by the pages. Dates use the visitor's local time (Cairo in the plan).

export const egp = n => `EGP ${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const time = iso => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
export const dayShort = iso => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short' });
export const dayNum = iso => new Date(iso).getDate();
export const month = iso => new Date(iso).toLocaleDateString('en-GB', { month: 'short' });
export const dateLong = iso => new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
export const dateShort = iso => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export const when = iso => `${dateShort(iso)} at ${time(iso)}`;
export const dayKey = iso => new Date(iso).toLocaleDateString('en-CA');
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function relative(iso) {
  const diff = new Date(iso).getTime() - Date.now();
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [unit, ms] of [['day', 86400000], ['hour', 3600000], ['minute', 60000]]) {
    if (Math.abs(diff) >= ms || unit === 'minute') return rtf.format(Math.round(diff / ms), unit);
  }
  return '';
}

export function countdown(iso) {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return 'any moment';
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h ? `${h} h ${m} min` : `${m} min`;
}

export const initials = name => name.split(' ').map(s => s[0]).slice(0, 2).join('');
export const first = name => name.split(' ')[0];

export const METHOD_NAMES = { card: 'Card', applepay: 'Apple Pay', wallet: 'Mobile wallet', instapay: 'InstaPay', fawry: 'Fawry' };

// One colour per shelf, used on covers and spines (the moment), never on the chrome
export const SHELF_COLORS = { career: '#6b2f2c', creative: '#2d5248', business: '#6a5022', language: '#2f3f60' };
export const SHELF_NAMES = { career: 'Career', creative: 'Creative', business: 'Small business', language: 'Language' };

// Labels for the two sides of the same booking. Buyer words and provider words differ on purpose.
export const BUYER_STATUS = {
  requested: ['Waiting for an answer', '#f2c66d'],
  accepted: ['Accepted, pay to confirm', '#f2c66d'],
  held: ['Paid, money held', '#9fd0b6'],
  reported: ['No show reported', '#f08a80'],
  support: ['With the support desk', '#f08a80'],
  completed: ['Done', '#9fd0b6'],
  refunded: ['Refunded', '#b3ab9f'],
  declined: ['Declined', '#b3ab9f'],
  expired: ['No answer in time', '#b3ab9f'],
  cancelled: ['Cancelled', '#b3ab9f'],
};
export const PROVIDER_STATUS = {
  requested: ['New request', '#f2c66d'],
  accepted: ['Waiting for payment', '#b3ab9f'],
  held: ['Booked and paid', '#9fd0b6'],
  reported: ['Buyer reported a no show', '#f08a80'],
  support: ['With the support desk', '#f08a80'],
  completed: ['Done', '#9fd0b6'],
  refunded: ['Refunded to the buyer', '#b3ab9f'],
  declined: ['You declined', '#b3ab9f'],
  expired: ['Expired', '#b3ab9f'],
  cancelled: ['Buyer cancelled', '#b3ab9f'],
};
