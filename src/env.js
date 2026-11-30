import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PORT: { public: true },
	SERVER_PORT: { public: true },
	CLIENT_URL: { public: true },
	SERVER_URL: { public: true },

	EXTRA_CREDIT: { public: true },
	EXTRA_CREDIT_TEXT: { public: true },
	EXTRA_CREDIT_URL: { public: true },
});