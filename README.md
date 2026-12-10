<p align="center">
  <img src="docs/art/banner.svg" alt="Open Book. Borrow thirty minutes from someone who has done it." width="100%" />
</p>

<p align="center">
  <img alt="SvelteKit 2" src="https://img.shields.io/badge/SvelteKit-2-ff3e00?style=flat-square&logo=svelte&logoColor=white" />
  <img alt="Svelte 5" src="https://img.shields.io/badge/Svelte-5-ff3e00?style=flat-square&logo=svelte&logoColor=white" />
  <img alt="Node 20.19 or newer" src="https://img.shields.io/badge/Node-20.19%2B-3c873a?style=flat-square&logo=node.js&logoColor=white" />
  <img alt="Storage: local JSON" src="https://img.shields.io/badge/storage-local%20JSON-f2c66d?style=flat-square" />
  <img alt="No external APIs" src="https://img.shields.io/badge/external%20APIs-none-9fd0b6?style=flat-square" />
</p>

<p align="center">
  <b>A marketplace prototype where people in Egypt book a 30 minute video session with someone who has done what they are stuck on.<br/>The payment is held until the session happens.</b>
</p>

<p align="center">
  <a href="#run-it">Run it</a> ·
  <a href="#put-it-online">Put it online</a> ·
  <a href="#demo-accounts">Demo accounts</a> ·
  <a href="#screens">Screens</a> ·
  <a href="#who-sees-what">Who sees what</a> ·
  <a href="#how-a-booking-works">How a booking works</a> ·
  <a href="#how-the-code-follows-the-business-plan">Business rules</a> ·
  <a href="#design">Design</a>
</p>

---

## Why Open Book

A student with a CV that gets no calls, a home baker who is not sure her prices are right, a junior designer about to pitch a Gulf client. Each of them needs half an hour with someone who has been there, not a course and not a forum thread.

Open Book is built like a lending library of people. Providers sit on four shelves (career, creative and software, small business, language). A buyer picks a person, sends a question for a free half hour, pays once the provider accepts, and the money stays held by the payment gateway until the session takes place. If the provider does not show up, the buyer gets every pound back.


<p align="center">
  <img src="docs/art/people.svg" alt="Four providers drawn as clothbound books with library pockets" width="100%" />
</p>

## Run it

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
git clone https://github.com/<your-username>/open-book.git
cd open-book
npm install
npm run dev
```

The site opens at **http://localhost:5173** on the log in page. On Windows you can also double click `start.bat`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site with live reload on port 5173 |
| `npm start` | Builds the production version and serves it on port 3000 |
| `npm run reset-data` | Deletes `data/db.json`. Run it with the site stopped and the seed is rebuilt on the next start |

The first request creates `data/db.json` from the seed. Sample dates are generated around today, so there are always open slots and recent activity.

## Put it online

The site is ready for [Vercel](https://vercel.com). On your computer the data lives in `data/db.json`. Vercel has no lasting disk, so there it keeps the same data in a free Upstash Redis database instead.

1. Push this repository to GitHub.
2. In Vercel, choose **Add New**, then **Project**, and import the repository. Keep the detected SvelteKit settings and deploy.
3. Open the project's **Storage** tab, create an **Upstash for Redis** database on the free plan and connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
4. Redeploy once (Deployments, the menu on the latest one, **Redeploy**) so the site picks up the database.

The first visit fills the database with the demo data. After that, accounts and bookings stay put between visits and deploys.

The build switches adapters on its own: `svelte.config.js` uses Vercel's adapter when Vercel is building and the Node adapter everywhere else. Without step 3 the site still opens, but it writes to Vercel's temporary folder, so accounts and bookings vanish at random.

## Demo accounts

Every demo account uses the password **`openbook`**.

| Role | Email | Good for trying |
| --- | --- | --- |
| Buyer | `mariam@openbook.test` | A paid session coming up and a finished one with a review |
| Buyer | `heba@openbook.test` | A request waiting for Omar |
| Buyer | `salma@openbook.test` | A request that came through Omar's own link |
| Provider | `omar@openbook.test` | New requests to accept or decline, payouts |
| Provider | `nour@`, `karim@`, `yasmine@`, `laila@` and others | Live listings on every shelf |

You can also sign up. A new **buyer** goes straight to Explore. A new **provider** goes through four setup steps and then waits while the support desk checks their evidence. A demo button stands in for that support agent.

Each open booking has **demo controls** at the bottom of its page. They move time forward, so you can show what happens after the session, after 12 hours without an answer, or after 24 hours without a reply to a no show report. The same panel has **Reset all demo data**, which puts everything back.

## Screens

<table>
  <tr>
    <td width="50%"><img src="docs/screens/home.png" alt="Home page with a shelf of providers and an index card" /></td>
    <td width="50%"><img src="docs/screens/explore.png" alt="Explore page with providers shown as clothbound books" /></td>
  </tr>
  <tr>
    <td><b>Home.</b> Each spine on the shelf is a provider. Hover one and it rises while the index card shows who they are.</td>
    <td><b>Explore.</b> Providers as clothbound books with a library pocket for price, rating and next free time. Hover opens the cover.</td>
  </tr>
  <tr>
    <td><img src="docs/screens/profile.png" alt="Provider profile with checked evidence and reviews" /></td>
    <td><img src="docs/screens/booking.png" alt="Third booking step with the slip and the receipt" /></td>
  </tr>
  <tr>
    <td><b>Profile.</b> Evidence that the support desk checked, reviews from real sessions, and the next free times.</td>
    <td><b>Booking.</b> Three numbered steps: time, question, review. Nothing is charged when the request is sent.</td>
  </tr>
  <tr>
    <td><img src="docs/screens/buyer-slip.png" alt="Buyer view of a paid booking as a borrowing slip with date stamps" /></td>
    <td><img src="docs/screens/provider-request.png" alt="Provider view of a request as a work order" /></td>
  </tr>
  <tr>
    <td><b>Buyer view.</b> A borrowing slip. Each step gets a red date stamp, and the newest one lands when the page opens.</td>
    <td><b>Provider view.</b> A work order in the studio: the question first, then exactly what the provider receives.</td>
  </tr>
  <tr>
    <td><img src="docs/screens/studio.png" alt="Provider studio overview with tiles and own link" /></td>
    <td><img src="docs/screens/earnings.png" alt="Provider earnings with weekly Thursday payouts" /></td>
  </tr>
  <tr>
    <td><b>Studio.</b> What needs attention today, upcoming sessions and the provider's own link with its starter rate.</td>
    <td><b>Earnings.</b> Weekly payouts every Thursday to InstaPay or a bank account.</td>
  </tr>
  <tr>
    <td><img src="docs/screens/how-it-works.png" alt="How it works page with a slip that gets stamped while you scroll" /></td>
    <td><img src="docs/screens/login.png" alt="Log in page with the old sage on the password field" /></td>
  </tr>
  <tr>
    <td><b>How it works.</b> Five steps in order. The example slip on the side is stamped as you read.</td>
    <td><b>Log in.</b> The only door in. The old sage on the password field looks away until you ask him to show it.</td>
  </tr>
</table>

<p align="center">
  <img src="docs/screens/mobile.png" alt="Three phone screens: log in, the shelf and the borrowing slip" width="88%" />
</p>

### When a page is missing

<p align="center">
  <img src="docs/screens/not-found.png" alt="404 page: an open book with a torn out page stamped Missing, and the old sage looking surprised" width="100%" />
</p>

A wrong address, or a link to a provider or booking that no longer exists, opens the 404 page. The same old sage from the password field leafs through a book with you: three pages flip, he glances along the shelves, the book stops at a torn stub where the page should be, and a red **Missing** stamp lands. He raises his brows and turns to you. The sequence plays once, about four seconds, and replays from **Look again** or a click on him. With reduced motion turned on it shows the final picture straight away.

The buttons follow who is looking: **Log in** and **Sign up** when signed out, **Go home** and **Explore** for a buyer, **Back to your studio** for a provider. Other errors use the same scene with a **Torn** stamp.

## Who sees what

Nothing is public. Every page except log in and sign up asks you to sign in first, and the page you wanted is remembered so you land there afterwards (a provider's own link survives the trip through sign up).

| | Signed out | Buyer | Provider |
| --- | --- | --- | --- |
| Log in, sign up | ✓ | sent home | sent to the studio |
| Home, Explore, profiles, How it works | sent to log in | ✓ | sent to the studio |
| Booking and My sessions | sent to log in | ✓ | sent to the studio |
| Studio (overview, requests, schedule, earnings, listing) | sent to log in | sent home | ✓ |
| Their own public page | | | ✓ as a preview |
| An address that does not exist | 404 page | 404 page | 404 page |

The rules live in one place, `src/lib/server/access.js`, and run in the root layout so they apply to every navigation. Form posts from signed out visitors are refused in `src/hooks.server.js`.

## How a booking works

<p align="center">
  <img src="docs/art/lifecycle.svg" alt="The life of a booking from request to payout, with the branches for declines, cancelling, refunds and disputes" width="100%" />
</p>

| Status | Meaning | Who moves it on |
| --- | --- | --- |
| `requested` | The buyer sent a question for a slot | Provider accepts or declines within 12 hours |
| `accepted` | Nothing charged yet | Buyer pays to confirm |
| `held` | Paid. The gateway holds the money and the meeting link is shared | The session happens |
| `reported` | The buyer said the provider did not join | Provider answers within 24 hours, or the refund is automatic |
| `support` | The provider says they attended | A person on the support desk decides |
| `completed` | Money released, paid out the next Thursday | Done. A buyer no show still counts as completed |
| `refunded` | Money back in full, fee included | Done |
| `declined`, `expired`, `cancelled` | Closed before any payment | Done. The buyer is shown three alternatives |

Time based rules (expiry, automatic release, automatic refund) run whenever bookings are read, so the prototype needs no background jobs.

## Two roles, two products

<p align="center">
  <img src="docs/art/roles.svg" alt="The buyer sees a paper borrowing slip, the provider sees a work order in the studio" width="100%" />
</p>

Buyers and providers never share a screen. Buyers use the top navigation with a lamp amber accent and see each booking as a paper slip. Providers are sent to `/studio`, a separate layout with a sidebar, a sage accent and their own words for every status. The same booking reads "Paid, money held" to the buyer and "Booked and paid" to the provider.

Every page and form action also checks the role on the server (`src/lib/server/guard.js`), so typing a studio address as a buyer, or the other way round, simply sends you back to your own side.

## How the code follows the business plan

| Rule from the plan | Where it lives |
| --- | --- |
| 30 minute sessions, the provider sets the price (EGP 100 to 2,000) | `src/lib/pricing.js`, studio listing |
| Buyer service fee of 7.5% on top of the price | `quote()` in `src/lib/pricing.js` |
| Open Book commission of 20% from the provider's price | `quote()` |
| Starter rate of 10% on the provider's own link for the first six months | `quote(..., { starter })`, studio overview |
| The provider has 12 hours to answer, or the request expires | `sweep()` in `src/lib/server/bookings.js` |
| Money held by the gateway until the session | `held` status |
| Free cancelling up to 24 hours before the start | `cancel()` |
| No show report, automatic refund after 24 hours of silence | `reportNoShow()`, `sweep()` |
| Disputes go to a person, Sunday to Thursday 13:00 to 21:00 | `support` status |
| A buyer who does not join still pays | `markDone(user, id, true)` |
| Money released 24 hours after the session if nobody reports a problem | `sweep()` |
| Weekly Thursday payouts to InstaPay or a bank | `overview()` in `src/lib/server/studio.js` |
| Evidence checked before a new listing goes live | setup flow, `demoApprove()` |
| Declined or expired requests show three alternatives | `alternatives()` |
| No medical, legal or financial advice, therapy or exam help | `scopeCheck()` |
| Gender is a buyer filter only, never a ranking factor | `search()` in `src/lib/server/catalog.js` |
| Reviews only from completed sessions | `review()` |

A worked example: a provider charging **EGP 300** costs the buyer **EGP 322.50**. Through search the provider receives **EGP 240**. Through their own link in the first six months they receive **EGP 270**. The buyer pays the same either way.

## Under the hood

```
src/
  app.html                 Rubik font, favicon
  app.css                  design tokens, buttons, forms, custom scrollbar
  hooks.server.js          reads the session cookie, refuses posts from signed out visitors
  lib/
    pricing.js             fees and commission, shared by server and pages
    format.js              dates, money, and the status words for each side
    motion.js              label roll and press ring for every button
    components/            Shelf, ShelfArt, BookCard, Slip, PasswordField, Sage, AuthShell, Nav, ListingFields
    server/
      store.js             the JSON document: a file locally, Upstash Redis on Vercel
      seed.js              12 providers, 3 buyers, reviews, sample bookings
      auth.js              sign up, log in, sessions (scrypt and httpOnly cookies)
      catalog.js           shelves, search, open slots, profiles
      bookings.js          the booking state machine
      studio.js            provider overview, payouts, listing editor
      access.js            which pages each role may open
      guard.js             role checks inside loads and form actions
  routes/
    /                      home with the shelf
    /explore               search and filters
    /p/[id]                provider profile
    /p/[id]/book           three step booking
    /sessions              buyer sessions and the borrowing slip
    /studio                provider studio: overview, requests, schedule, earnings, listing, setup
    /login  /signup        accounts stored in the JSON file
    /how-it-works
    +error.svelte          the 404 page: the sage, the flipping book and the Missing stamp
data/db.json               created on first run, ignored by git
```

**Accounts.** Passwords are hashed with `scrypt` from `node:crypto`. Sessions are random tokens in an `httpOnly` cookie that lasts 14 days. All of it lives in `data/db.json`, so the two kinds of user are easy to inspect.

**Forms.** Every action is a SvelteKit form action, so the flows work with JavaScript turned off and are enhanced when it is on.

**Dependencies.** SvelteKit, Svelte, Vite, the Node and Vercel adapters, and Lucide icons. Redis is reached with plain `fetch`, so there is no database driver.

## Design

The direction was written before any screen was drawn. The full notes are in [`docs/design-system.md`](docs/design-system.md).

- **World.** A lending library after hours: spines on a shelf, borrowing slips, date stamps, lamplight on paper.
- **Two moments carry the richness.** The shelf on the home page and the slip on each booking. Everything else stays quiet.
- **Type.** Rubik at 400 and 500.
- **Colour.** Warm dark neutrals, one accent per role (amber `#f2c66d` for buyers, sage `#9fd0b6` for providers), paper `#f4eddf` and stamp red `#a2412c`.


## Not in this prototype

- The Arabic interface from the plan
- Real payments through a gateway
- Real video rooms and calendar invites
- Email, SMS or WhatsApp notifications
- A support desk dashboard (the demo buttons stand in for it)

