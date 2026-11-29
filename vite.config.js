import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const customPlugin = {
	handleHotUpdate({ file, server }) {
		server.ws.send({type: 'full-reload'});
		return [];
	}
};

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter()
		}),
		customPlugin
	],
	server: {
		port: 8080
	}
});
