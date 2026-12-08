import { error } from '@sveltejs/kit';
import { provider, priceFor } from '$lib/server/catalog.js';

export const load = ({ params, url }) => {
  const p = provider(params.id);
  if (!p) error(404, 'This person is not on the shelves right now');
  const ownLink = url.searchParams.get('ref') === 'own';
  return { p, ownLink, quote: priceFor(p, ownLink) };
};
