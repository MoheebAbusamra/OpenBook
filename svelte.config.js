// SvelteKit config: the Node adapter lets `npm start` run the built app with plain Node, no hosting service needed
import adapter from '@sveltejs/adapter-node';

export default {
  kit: { adapter: adapter() },
};
