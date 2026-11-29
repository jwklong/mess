<script>
    import Client from "#lib/client/client.svelte.js";

    import HubComponent from "#lib/client/components/HubComponent.svelte";
    import GameComponent from "#lib/client/components/GameComponent.svelte";

    import { onMount } from "svelte";
    import { goto, pushState } from '$app/navigation';
	import { page } from '$app/state';

    let { lobbyId = null } = $props();

    /** @type {Client?} */
    let client = $state(null);

    let creatingClient = false;
    async function createClient(id, config) {
        if (creatingClient || (id && id === '')) return;
        creatingClient = true;

        try {
            client = await Client.create(id, config);
            goto(`/lobby/${client.lobbyId}`, {state: page.state, shallow: true});
            creatingClient = false;
            return true;
        } catch (e) {console.error(e)}

        creatingClient = false;
        return false;
    }

    onMount(async () => {
        if (lobbyId) {
            const joined = await createClient(lobbyId);
            if (!joined) {
                goto('/', {state: page.state, shallow: true});
            }
        }
    });
</script>

{#if !client}
    <HubComponent createClient={createClient} />
{:else}
    <GameComponent client={client} />
{/if}