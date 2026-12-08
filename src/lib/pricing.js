// The money rules from the business plan (section 7), shared by the server and the pages.
// The buyer pays the provider's price plus a 7.5% fee. Open Book keeps 20% commission,
// or 10% on clients a provider brings through their own link during their first six months.

export const BUYER_FEE = 0.075;
export const COMMISSION = 0.2;
export const STARTER_COMMISSION = 0.1;
export const STARTER_MONTHS = 6;
export const SESSION_MINUTES = 30;
export const ACCEPT_HOURS = 12;
export const REPORT_HOURS = 24;
export const FREE_CANCEL_HOURS = 24;

const round2 = n => Math.round(n * 100) / 100;

export function starterEndsAt(joinedAt) {
  const end = new Date(joinedAt);
  end.setMonth(end.getMonth() + STARTER_MONTHS);
  return end;
}

export const inStarterPeriod = (joinedAt, at = new Date()) => at < starterEndsAt(joinedAt);

export function quote(price, { starter = false } = {}) {
  const rate = starter ? STARTER_COMMISSION : COMMISSION;
  const fee = round2(price * BUYER_FEE);
  const commission = round2(price * rate);
  return {
    price,
    fee,
    buyerPays: round2(price + fee),
    rate,
    commission,
    providerReceives: round2(price - commission),
    starter,
  };
}
