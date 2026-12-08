// Demo data: shelves, accounts, providers, reviews and bookings. Dates are relative to the moment the seed runs,
// so the demo always has open slots and recent activity. People and evidence are fictional. The buyers and two of the
// providers follow the role played interviews in the business plan (Appendix A).
import { hashPassword } from './password.js';

export const DEMO_PASSWORD = 'openbook';
const DAY = 86400000;

export const SHELVES = [
  { key: 'career', name: 'Career and job search', blurb: 'CVs, portfolios, interviews, a first salary', expected: 300, color: '#5b2a2a' },
  { key: 'creative', name: 'Creative and software', blurb: 'Portfolio reviews, Figma, Illustrator, Excel', expected: 300, color: '#2c4a43' },
  { key: 'business', name: 'Small business', blurb: 'Pricing, a spreadsheet you trust, an Instagram shop', expected: 400, color: '#5a4520' },
  { key: 'language', name: 'Language and practice', blurb: 'Speaking practice, interview English, a new hobby', expected: 200, color: '#2c3a57' },
];

const evenings = (days, from = '18:00', to = '21:00') => days.map(day => ({ day, from, to }));

const PROVIDERS = [
  ['p_omar', 'Omar Said', 'omar', 'man', 'Maadi, Cairo', 'career', 'HR manager who reads 200 CVs a month',
    'I run hiring at a logistics company. Bring your CV or a job ad and we fix what a recruiter sees in the first ten seconds, or we run a mock interview.',
    ['CV review', 'Mock interview', 'Salary talk', 'LinkedIn'], ['Arabic', 'English'], 450,
    ['Nine years in HR, logistics', 'LinkedIn profile checked'], 'Teams', evenings([1, 3], '19:00', '21:30'), 8, 3],
  ['p_karim', 'Karim Adel', 'karim', 'man', 'Alexandria', 'creative', 'Freelance brand designer with 60 Gulf clients',
    'Portfolio reviews, pricing your first brand project, or getting faster in Illustrator. Send your portfolio link with the question.',
    ['Portfolio review', 'Illustrator', 'Freelance pricing'], ['Arabic', 'English'], 250,
    ['Behance portfolio, 41 projects', 'Client invoices seen'], 'Google Meet', evenings([0, 2, 4], '20:00', '22:00'), 2, 5],
  ['p_nour', 'Nour Hamdy', 'nour', 'woman', 'Heliopolis, Cairo', 'career', 'Marketing lead who has hired 30 juniors',
    'Marketing CVs, case study interviews and how to talk about salary when you are new to the field. Honest and practical.',
    ['Marketing CV', 'Case interview', 'Salary talk'], ['Arabic', 'English'], 300,
    ['Head of marketing, consumer goods', 'Identity checked'], 'Zoom', [...evenings([0, 2], '18:00', '20:00'), { day: 5, from: '10:00', to: '12:00' }], 11, 2],
  ['p_yasmine', 'Yasmine Fawzy', 'yasmine', 'woman', 'Zamalek, Cairo', 'business', 'Accountant for 40 home businesses',
    'Price your boxes, set up a one page spreadsheet you trust, and know your real profit. Bring last month’s numbers.',
    ['Pricing', 'Spreadsheet setup', 'Profit check'], ['Arabic'], 400,
    ['Practising accountant, 12 years', 'Sample spreadsheet reviewed'], 'Zoom', [...evenings([0, 1, 3], '21:00', '23:00'), { day: 5, from: '09:00', to: '11:30' }], 5, 4],
  ['p_hassan', 'Hassan Mostafa', 'hassan', 'man', 'Giza', 'business', 'Grew an Instagram shop to 30k followers',
    'Instagram shop basics: photos with a phone, captions that sell, and replying to messages without losing a day.',
    ['Instagram shop', 'Product photos', 'Message sales'], ['Arabic'], 350,
    ['Shop account and sales screenshots checked'], 'Google Meet', evenings([2, 4], '17:00', '19:00'), 1, 8],
  ['p_laila', 'Laila Ibrahim', 'laila', 'woman', 'Mansoura', 'language', 'English teacher for interview speaking',
    'Thirty minutes of real speaking. I listen, then fix the three things that make you freeze. Good before an internship interview.',
    ['Speaking practice', 'Interview English', 'Pronunciation'], ['English', 'Arabic'], 150,
    ['CELTA certificate seen', 'Identity checked'], 'Zoom', [...evenings([0, 1, 2, 3], '16:00', '18:00'), { day: 6, from: '11:00', to: '13:00' }], 3, 2],
  ['p_tarek', 'Tarek Nabil', 'tarek', 'man', 'Smart Village', 'career', 'Senior engineer who runs tech interviews',
    'Technical interview rehearsal for junior developers: one problem, out loud, with feedback on how you think.',
    ['Tech interview', 'GitHub review', 'Junior roles'], ['English', 'Arabic'], 400,
    ['Senior engineer, fintech', 'GitHub profile checked'], 'Google Meet', evenings([1, 3, 6], '20:00', '22:00'), 14, 6],
  ['p_mai', 'Mai Gamal', 'mai', 'woman', 'New Cairo', 'creative', 'Product designer, Figma from scratch',
    'Stuck in Figma? Auto layout, components, or a first case study. Share your file link in the question.',
    ['Figma', 'Case study', 'UX portfolio'], ['English', 'Arabic'], 300,
    ['Dribbble and shipped apps checked'], 'Google Meet', evenings([0, 2, 4], '19:00', '21:00'), 4, 3],
  ['p_sherif', 'Sherif Aly', 'sherif', 'man', 'Nasr City', 'creative', 'Excel trainer, formulas that save hours',
    'Bring the spreadsheet that is eating your week. Lookups, pivot tables, or a clean template.',
    ['Excel', 'Pivot tables', 'Dashboards'], ['Arabic'], 250,
    ['Corporate trainer, six years'], 'Teams', evenings([1, 2, 3], '18:00', '20:00'), 9, 5],
  ['p_dina', 'Dina Kamal', 'dina', 'woman', 'Alexandria', 'language', 'Conversational French and English',
    'Gentle conversation practice for nervous speakers. Short sessions, lots of talking, a list of new words after.',
    ['French', 'Conversation', 'Confidence'], ['French', 'English', 'Arabic'], 200,
    ['DALF C1 certificate seen'], 'Zoom', [...evenings([2, 4], '17:00', '19:00'), { day: 5, from: '10:00', to: '12:00' }], 6, 4],
  ['p_ahmed', 'Ahmed Samir', 'ahmed', 'man', 'Downtown Cairo', 'language', 'Arabic calligraphy for beginners',
    'Hobby calligraphy: tools, the first strokes, and a weekly practice plan you can keep.',
    ['Calligraphy', 'Practice plan'], ['Arabic'], 180,
    ['Exhibited work checked'], 'Google Meet', [{ day: 5, from: '14:00', to: '17:00' }, { day: 6, from: '14:00', to: '16:00' }], 2, 10],
  ['p_rana', 'Rana Youssef', 'rana', 'woman', 'Sheikh Zayed', 'career', 'Recruiter for banks and consulting',
    'Applying to a bank or a consulting firm? Screening calls, competency questions and what to say about weaknesses.',
    ['Screening call', 'Competency questions', 'Banking roles'], ['Arabic', 'English'], 350,
    ['Recruiter, seven years', 'Identity checked'], 'Teams', evenings([0, 1, 3], '19:00', '21:00'), 7, 3],
];

const BUYERS = [
  ['u_mariam', 'Mariam Hassan', 'mariam'],
  ['u_heba', 'Heba Mahmoud', 'heba'],
  ['u_salma', 'Salma Ashraf', 'salma'],
];

function nextAt(from, day, hhmm, minDays = 0) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(from.getTime() + minDays * DAY);
  d.setHours(h, m, 0, 0);
  while (d.getDay() !== day || d < from) d.setTime(d.getTime() + DAY);
  return d;
}

export function buildSeed() {
  const now = new Date();
  const iso = d => d.toISOString();
  const ago = days => iso(new Date(now.getTime() - days * DAY));
  const ahead = hours => iso(new Date(now.getTime() + hours * 3600000));
  const { salt, hash } = hashPassword(DEMO_PASSWORD); // one hash shared by the demo accounts keeps the seed fast

  const providers = PROVIDERS.map(([id, name, handle, gender, city, topic, headline, about, skills, languages, price, evidence, meetingTool, weeklyHours, months, responseHours]) => {
    const joined = new Date(now);
    joined.setMonth(joined.getMonth() - months);
    return {
      id, userId: `u_${handle}`, name, gender, city, topic, headline, about, skills, languages, price,
      evidence: evidence.map(label => ({ label, checked: true })), meetingTool, weeklyHours, payout: 'instapay',
      responseHours, joinedAt: iso(joined), status: 'live', setupStep: 5,
    };
  });

  const users = [
    ...BUYERS.map(([id, name, handle]) => ({ id, name, email: `${handle}@openbook.test`, role: 'buyer', salt, hash, createdAt: ago(60) })),
    ...PROVIDERS.map(([id, name, handle]) => ({ id: `u_${handle}`, name, email: `${handle}@openbook.test`, role: 'provider', providerId: id, salt, hash, createdAt: ago(200) })),
  ];

  const reviews = [
    ['p_omar', 'Mariam H.', 5, 'He found the problem in my CV in two minutes. Three interview calls the next week.', 12],
    ['p_omar', 'Ali R.', 5, 'The mock interview was harder than the real one, which is exactly what I needed.', 30],
    ['p_omar', 'Farida S.', 4, 'Very direct. Bring a specific job ad, not a general question.', 44],
    ['p_karim', 'Mostafa E.', 5, 'Told me to charge double for the brand project. The client said yes.', 9],
    ['p_karim', 'Hana M.', 4, 'Good portfolio feedback. A written note after would help.', 21],
    ['p_nour', 'Mariam H.', 5, 'Finally someone who explained how to answer the salary question.', 6],
    ['p_nour', 'Yara T.', 5, 'Kind and honest. Booked again for the case interview.', 18],
    ['p_yasmine', 'Heba M.', 5, 'My boxes were underpriced by 20%. I fixed it the same night.', 15],
    ['p_yasmine', 'Samir K.', 4, 'Clear spreadsheet, a bit fast for me.', 40],
    ['p_hassan', 'Nada F.', 4, 'Useful caption tips. The session started five minutes late.', 11],
    ['p_laila', 'Salma A.', 5, 'I spoke English for 25 minutes without freezing. First time ever.', 4],
    ['p_laila', 'Omar G.', 5, 'Exactly the practice I needed before my internship interview.', 26],
    ['p_tarek', 'Youssef N.', 5, 'Thinking out loud is a skill. He trained it in one session.', 14],
    ['p_tarek', 'Karma L.', 4, 'Hard questions, fair feedback.', 35],
    ['p_mai', 'Ola D.', 5, 'Auto layout finally makes sense.', 8],
    ['p_sherif', 'Hesham B.', 5, 'One pivot table saves me a day every week.', 19],
    ['p_dina', 'Rania S.', 5, 'Patient and fun. My French is coming back.', 22],
    ['p_rana', 'Ahmed Z.', 5, 'Her screening call tips got me to the final round at the bank.', 10],
  ].map(([providerId, author, rating, text, days], i) => ({ id: `r_${i}`, providerId, author, rating, text, createdAt: ago(days) }));

  const firstSlot = (pid, minDays) => {
    const p = providers.find(x => x.id === pid);
    const w = p.weeklyHours[0];
    return iso(nextAt(now, w.day, w.from, minDays));
  };
  const b = (x) => ({ ownLink: false, starter: false, paymentMethod: null, review: null, recap: null, history: [], ...x });
  const h = (...pairs) => pairs.map(([status, at]) => ({ status, at }));

  const bookings = [
    b({ id: 'b_1001', buyerId: 'u_mariam', providerId: 'p_nour', startsAt: firstSlot('p_nour', 1), price: 300,
      question: 'I have a second round interview for a junior brand marketing role. They asked for a short case. How do I structure it in ten minutes?',
      status: 'held', paymentMethod: 'instapay', meetingLink: 'https://zoom.us/j/ob1001demo', createdAt: ago(1),
      history: h(['requested', ago(1)], ['accepted', ago(0.9)], ['held', ago(0.85)]) }),
    b({ id: 'b_1002', buyerId: 'u_mariam', providerId: 'p_omar', startsAt: ago(12), price: 450,
      question: 'I applied to 30 marketing jobs and got two replies. What is wrong with my CV?',
      status: 'completed', paymentMethod: 'card', meetingLink: 'https://teams.microsoft.com/l/ob1002demo', createdAt: ago(14),
      review: { rating: 5, text: 'He found the problem in my CV in two minutes.' },
      recap: 'Move the results to the top of each role. Cut the objective. Use the exact words from the job ad in your skills line.',
      history: h(['requested', ago(14)], ['accepted', ago(13.9)], ['held', ago(13.8)], ['completed', ago(12)]) }),
    b({ id: 'b_1003', buyerId: 'u_heba', providerId: 'p_omar', startsAt: firstSlot('p_omar', 2), price: 450,
      question: 'I want to hire my first part time assistant for the bakery. What should I ask in a short interview?',
      status: 'requested', createdAt: ago(0.1), expiresAt: ahead(10), history: h(['requested', ago(0.1)]) }),
    b({ id: 'b_1004', buyerId: 'u_salma', providerId: 'p_omar', startsAt: firstSlot('p_omar', 9), price: 450,
      question: 'Could you run a mock HR interview for an engineering internship? I freeze when they ask me to talk about myself.',
      status: 'requested', ownLink: true, createdAt: ago(0.05), expiresAt: ahead(11), history: h(['requested', ago(0.05)]) }),
    b({ id: 'b_1005', buyerId: 'u_salma', providerId: 'p_omar', startsAt: ago(20), price: 450,
      question: 'How do I explain a gap year in an interview?',
      status: 'completed', paymentMethod: 'fawry', meetingLink: 'https://teams.microsoft.com/l/ob1005demo', createdAt: ago(22),
      history: h(['requested', ago(22)], ['accepted', ago(21.8)], ['held', ago(21.7)], ['completed', ago(20)]) }),
  ];

  return { meta: { seededAt: iso(now) }, shelves: SHELVES, users, providers, reviews, bookings, sessions: {} };
}
