import { search, shelves } from '$lib/server/catalog.js';

const KEYS = ['q', 'topic', 'language', 'gender', 'max', 'when', 'sort'];
export const load = ({ url }) => {
  const q = Object.fromEntries(KEYS.map(k => [k, url.searchParams.get(k) || '']));
  return { q, results: search(q), shelves: shelves() };
};
