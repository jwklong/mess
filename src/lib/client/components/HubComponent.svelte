<script>
    import defaultConfig from "#lib/shared/config.js";

    import ConfigComponent from "#lib/client/components/ConfigComponent.svelte";

	import Icon from "#lib/client/assets/icon.svg";

    /** @type {HTMLInputElement} */
    let lobbyInput;

    let config = $state({...defaultConfig});

    let { createClient } = $props()
</script>

<div class="root">
    <div class="column">
        <div class="box">
            <ConfigComponent bind:config={config} />
            <button onclick={() => createClient(null, config)}>Make lobby</button>
        </div>
    </div>
    <div class="column">
        <div class="box" style:flex="initial">
            <input class="id" bind:this={lobbyInput} onkeypress={e => e.key === "Enter" && createClient(lobbyInput.value)} placeholder="123456" type="text" maxlength="6" />
            <button onclick={() => lobbyInput.value.length === 6 && createClient(lobbyInput.value)}>Join lobby</button>
            <button class="small" onclick={() => createClient("public")}>Join public lobby</button>
        </div>
        <div class="box">
            <div class="title">
                <!-- svelte-ignore a11y_missing_attribute -->
                <img src={Icon} />
                mess
            </div>
            <span>
                mess is like chess but designed for any amount of people.
                players get put into two teams, and then get to vote on the next move for their team!
                theres also no checks so technically you can blunder your king as well (because why not).
                go make a lobby or get someone elses lobby code
            </span>
        </div>
    </div>
</div>

<style>
    .root {
        display: flex;
        width: 100%;
        height: 100%;
        position: absolute;
        top: 0;
        left: 0;
        justify-content: center;
        align-items: center;
        overflow: hidden;
        gap: 1rem;
    }

    .column {
        height: 30rem;
        width: 20rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .box {
        flex: 1;
        background-color: #555;
        border-radius: 0.25rem;
        padding: 0.5rem;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    button {
        margin-top: auto;
        font-weight: 600;
        font-size: 1.5rem;
        padding: 0.25rem;
        border-radius: 0.25rem;
        border: none;
    }
    button.small {
        font-size: 1rem;
        margin-top: 0.5rem;
    }

    .id {
        border-radius: 0.25rem;
        font-size: 3rem;
        border: none;
        background-color: #333;
        color: #fff;
        text-align: center;
    }

    .title {
        display: flex;
        align-items: center;
        font-size: 1.5rem;
        font-weight: 600;
        gap: 0.5rem;
    }

    .title img {
        height: 3rem;
    }
</style>