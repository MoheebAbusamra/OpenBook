import { search, shelves } from '$lib/server/catalog.js';

export const load = () => ({ people: search().slice(0, 12), shelves: shelves() });
