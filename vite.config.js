import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, loadEnv } from 'vite';

const customPlugin = {
	handleHotUpdate({ file, server }) {
		server.ws.send({type: 'full-reload'});
		return [];
	}
};

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), '');
	const port = Number(env.CLIENT_PORT) || 8080;

	return {
		plugins: [
			sveltekit({
				adapter: adapter()
			}),
			customPlugin
		],
		server: {
			port
		},
		preview: {
			port
		}
	};
});