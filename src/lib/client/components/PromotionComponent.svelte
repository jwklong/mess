<script>
    import Board from "#lib/shared/board.svelte.js";
    import { Color, PieceType } from "#lib/shared/enums.js";
    import { PieceAssets } from "#lib/client/assets.js";

    /** @type {{
     *      board: Board
     *      color: Color
     *      disableMoves?: boolean
     *      onPromote?: (piece: PieceType) => void
     * }} */
    let { board, color, disableMoves = false, onPromote } = $props();
</script>

<div class="root" class:hidden={!board.isPromoting || board.outcome !== Color.UNKNOWN}>
    {#each Object.entries(board.promotionVotes) as [piece, votes]}
        <div class="choice">
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
            <!-- svelte-ignore a11y_missing_attribute -->
            <img
                class:black={board.turn === Color.BLACK}
                class:disabled={disableMoves || board.turn !== color}
                src={PieceAssets.get(piece)}
                onclick={_ => !disableMoves && board.turn === color && onPromote?.(piece)}
            />
            <span>x{votes}</span>
        </div>
    {/each}
</div>

<style>
    .root {
        position: absolute;
        top: 0;
        z-index: 10;
        width: 100%;
        height: 100%;
        backdrop-filter: brightness(0.5) blur(0.5rem);
        display: flex;
        justify-content: center;
        align-items: center;
    }
    .root.hidden {
        display: none;
    }

    .choice {
        width: 20%;
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    img {
        margin-bottom: 10%;
        border-radius: 20%;
    }
    img.black {
        filter: invert(1);
    }
    img:not(.disabled) {
        cursor: pointer;
    }
    img:hover:not(.disabled) {
        background-color: #fff2;
    }
    img:active:not(.disabled) {
        background-color: #fff4;
    }
</style>