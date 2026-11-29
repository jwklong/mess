

import { browser } from '$app/env';
export default function serverHelper() {
    if (!browser) {
        // server doesnt have rune stuff
        globalThis.$state = v => v;
    }
}