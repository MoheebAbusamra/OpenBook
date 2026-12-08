import { buyerBookings } from '$lib/server/bookings.js';
import { needBuyer } from '$lib/server/guard.js';

export const load = ({ locals, url }) => ({ bookings: buyerBookings(needBuyer(locals, url)) });
