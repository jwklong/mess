import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	CLIENT_PORT: { public: true },
	SERVER_PORT: { public: true },
	CLIENT_URL: { public: true },
	SERVER_URL: { public: true }
});