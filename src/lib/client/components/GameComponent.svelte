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
        <span class="id">{client.lobbyId}</span>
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
        height: 100%;
        max-height: 560px;
        position: absolute;
        top: max(0px, calc(50% - 280px));
        left: 0;
        justify-content: center;
        align-items: center;
        overflow: hidden;
    }

    .timer {
        width: 512px;
        height: 32px;
        margin-bottom: 16px;
        border-radius: 4px;
        overflow: hidden;
        box-sizing: border-box;
        border: 3px solid #fff;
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
        margin-left: 16px;
        padding: 8px;
        height: 100%;
        width: 240px;
        background-color: #555;
        box-sizing: border-box;
        border-radius: 4px;
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .id {
        font-size: 3em;
        text-align: center;
        margin: 8px 0;
    }

    .players {
        display: flex;
        justify-content: space-around;
        gap: 8px;
    }
    .players > * {
        flex: 1;
        text-align: center;
        background-color: #fff;
        color: #000;
        border-radius: 4px;
    }
    .players > .black {
        background-color: #000;
        color: #fff;
    }

    .title {
        text-align: center;
        font-weight: 600;
        margin-top: 0.5em;
    }
</style>