<script>
    import { VotingStyle } from "#lib/shared/enums.js";

    let { config = $bindable(), readonly = false } = $props();
</script>

<div class="root">
    <div class="option" title="How long voting takes (after one person has voted)">
        <span>Decision time</span>
        <input type="number" readonly={readonly} min="5" max="30" bind:value={config.moveCooldownDuration} />
    </div>
    <div class="option" title="How moves are decided">
        <span>Voting style</span>
        <select class:readonly={readonly} bind:value={config.votingStyle}>
            <option value={VotingStyle.GREATEST}>Most voted</option>
            <option value={VotingStyle.RANDOM}>Random</option>
        </select>
    </div>
    <div class="option" title="Opposing team can see your votes">
        <span>Show votes to everyone</span>
        <input type="checkbox" readonly={readonly} onclick={e => readonly && e.preventDefault()} bind:checked={config.sendMovesToEveryone} />
    </div>
    <div class="option" title="Lets players change moves after already making one">
        <span>Allow changing moves</span>
        <input type="checkbox" readonly={readonly} onclick={e => readonly && e.preventDefault()} bind:checked={config.allowChangingMoves} />
    </div>
    <div class="option" title="Any piece can be captured via en passant, not just pawns">
        <span>En passant all pieces</span>
        <input type="checkbox" readonly={readonly} onclick={e => readonly && e.preventDefault()} bind:checked={config.passantAll} />
    </div>
</div>

<style>
    .root {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }
    .option {
        display: flex;
        background-color: #333;
        padding: 4px;
        padding-left: 8px;
        border-radius: 4px;
        justify-content: space-between;
    }

    input, select {
        background-color: #0000;
        border: 2px solid #888;
        border-radius: 4px;
        color: #fff;
    }

    select option {
        background-color: #888;
    }

    input[type=number] {
        width: 48px;
        color: #fff;
        text-align: center;
    }

    input[readonly], select.readonly {
        pointer-events: none;
    }

    input[type=number]::-webkit-outer-spin-button,
    input[type=number]::-webkit-inner-spin-button {
        -webkit-appearance: none;
        margin: 0;
    }

    input[type=checkbox] {
        accent-color: #888;
        margin: 0;
        width: 1em;
        font-size: 1em;
    }
</style>