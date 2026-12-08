// Reads the listing fields that a form actually sent, so each setup step can save only its own part
export const PRESETS = {
  weekday_evenings: { label: 'Weekday evenings, 19:00 to 22:00', hours: [0, 1, 2, 3, 4].map(day => ({ day, from: '19:00', to: '22:00' })) },
  weekend_afternoons: { label: 'Friday and Saturday, 13:00 to 17:00', hours: [5, 6].map(day => ({ day, from: '13:00', to: '17:00' })) },
  lunch_breaks: { label: 'Lunch breaks, Sunday to Thursday 13:00 to 14:00', hours: [0, 1, 2, 3, 4].map(day => ({ day, from: '13:00', to: '14:00' })) },
};

export function readListing(f) {
  const body = {};
  const lines = v => String(v || '').split(/\n|,/).map(s => s.trim()).filter(Boolean);
  for (const k of ['headline', 'about', 'city', 'topic', 'gender', 'price', 'meetingTool', 'payout']) if (f.has(k)) body[k] = String(f.get(k));
  if (f.has('languages_sent')) body.languages = f.getAll('languages').map(String);
  if (f.has('skills')) body.skills = lines(f.get('skills'));
  if (f.has('evidence')) body.evidence = String(f.get('evidence')).split('\n').map(s => s.trim()).filter(Boolean);
  if (f.has('presets_sent')) body.weeklyHours = f.getAll('presets').flatMap(k => PRESETS[k]?.hours || []);
  return body;
}
