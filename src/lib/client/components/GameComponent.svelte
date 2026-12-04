<script>
    import Client from "#lib/client/client.svelte.js";
    import { Color } from "#lib/shared/enums.js";

    import BoardComponent from "#lib/client/components/BoardComponent.svelte";
    import ConfigComponent from "#lib/client/components/ConfigComponent.svelte";
    import { onMount } from "svelte";

    /** @type {{
     *      client: Client
     * }} */
    let { client } = $props();

    let timerDuration = $derived(client.config.moveCooldownDuration * 1000);
    let timerTimeout = $derived(client.timerTimeout);
    let timerProgress = $state(1);
    onMount(() => {
		let frame = requestAnimationFrame(function update() {
			frame = requestAnimationFrame(update);

			if (timerTimeout === 0) {
                timerProgress = 1;
            } else {
                timerProgress = (timerTimeout - Date.now()) / timerDuration;
            }
		});

		return () => {
			cancelAnimationFrame(frame);
		};
	});
</script>

<div class="root">
    <div class="board">
        <div class="timer" class:black={(client.board.outcome !== Color.UNKNOWN ? client.board.outcome : client.board.turn) === Color.BLACK}>
            <div class="progress" style:width="{timerProgress * 100}%"></div>
        </div>
        <BoardComponent
            board={client.board}
            color={client.color}
            disableMoves={!client.config.allowChangingMoves && client.madeMove}
            moves={client.voteMoves}
            onMove={client.sendVoteMove}
            onPromote={client.sendVotePromotion}
        />
    </div>
    <div class="info">
        <span class="id">{client.lobbyId.toUpperCase()}</span>
        <span class="title">Players</span>
        <span class="players">
            <span class="white">{client.whitePlayers}</span>
            <span class="black">{client.blackPlayers}</span>
        </span>
        <span class="title">Configuration</span>
        <ConfigComponent config={client.config} readonly />
    </div>
</div>

<style>
    .root {
        display: flex;
        width: 100%;
        height: 35rem;
        max-height: 35rem;
        position: absolute;
        top: calc(50% - 35rem / 2);
        left: 0;
        justify-content: center;
        align-items: center;
        overflow: hidden;
    }

    .board {
        display: flex;
        flex-direction: column;
        width: 32rem;
    }

    .timer {
        width: 100%;
        height: 2rem;
        margin-bottom: 1rem;
        border-radius: 0.25rem;
        overflow: hidden;
        box-sizing: border-box;
        border: 0.15rem solid #fff;
    }
    .timer.black {
        border-color: #000;
    }

    .progress {
        height: 100%;
        background-color: #fff;
    }
    .black .progress {
        background-color: #000;
    }

    .info {
        margin-left: 1rem;
        padding: 0.5rem;
        height: 100%;
        width: 15rem;
        background-color: #555;
        box-sizing: border-box;
        border-radius: 0.25rem;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .id {
        font-size: 3rem;
        text-align: center;
        margin: 0.5rem 0;
    }

    .players {
        display: flex;
        justify-content: space-around;
        gap: 0.5rem;
    }
    .players > * {
        flex: 1;
        text-align: center;
        background-color: #fff;
        color: #000;
        border-radius: 0.25rem;
    }
    .players > .black {
        background-color: #000;
        color: #fff;
    }

    .title {
        text-align: center;
        font-weight: 600;
        margin-top: 0.25rem;
    }
</style>