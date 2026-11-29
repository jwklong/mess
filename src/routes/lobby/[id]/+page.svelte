<script>
    import ClientComponent from "#lib/client/components/ClientComponent.svelte";
    
    import { page } from "$app/state";
</script>

<ClientComponent lobbyId={page.params.id} />