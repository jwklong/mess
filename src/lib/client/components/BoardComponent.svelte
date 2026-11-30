<script>
    import Board, {Piece} from "#lib/shared/board.svelte.js";
    /** @typedef {import("#lib/shared/board.svelte.js").Move} Move */
    import { Color, PieceType } from "#lib/shared/enums.js";
    import { PieceAssets } from "#lib/client/assets.js";

    import MovesComponent from "./MovesComponent.svelte";
    import PromotionComponent from "./PromotionComponent.svelte";

    /** @type {{
     *      board: Board
     *      color: Color
     *      moves?: Move[]
     *      disableMoves?: boolean
     *      onMove?: (move: Move) => void
     *      onPromote?: (piece: PieceType) => void
     * }} */
    let { board, color, moves = [], disableMoves = false, onMove, onPromote } = $props();

    /** @type {[number, number]?}*/
    let selectedPos = $state(null);
    /** @type {Piece?} */
    let selectedPiece = $derived(selectedPos && board.board[selectedPos[1]][selectedPos[0]]);
    /** @type {Move[]}*/
    let selectedMoves = $derived(selectedPos ? board.getPossibleMoves(selectedPos[0], selectedPos[1]) : []);

    /**
     * @param {number} x
     * @param {number} y
     * @param {boolean} force
     */
    function selectPiece(x, y, force = false) {
        if (disableMoves || !board.canMakeMove(color) || color !== board.board[y][x].color) return;
        if (!force && selectedPos && selectedPos[0] === x && selectedPos[1] === y) selectedPos = null;
        else selectedPos = [x, y];
    }

    $effect(() => {
        void board.board;
        selectedPos = null;
    });
</script>

<div class="root" class:flipped={color === Color.BLACK}>
    {#each board.board as row, y}
        <div class="row">
            {#each row as piece, x}
                {@const move = selectedMoves.find(move => move.nx === x && move.ny === y)}
                <!-- svelte-ignore a11y_click_events_have_key_events -->
                <!-- svelte-ignore a11y_no_static_element_interactions -->
                <div
                    class="tile"
                    onclick={() => move && onMove?.(move)}
                    ondragover={e => move && e.preventDefault()}
                    ondrop={() => move && onMove?.(move)}
                >
                    {#if move}
                        <div class="indicator"></div>
                    {/if}
                    {#if piece}
                        <!-- svelte-ignore a11y_click_events_have_key_events -->
                        <!-- svelte-ignore a11y_no_static_element_interactions -->
                        <div
                            class="piece"
                            class:selected={piece === selectedPiece}
                            draggable={!disableMoves && board.canMakeMove(color)}
                            ondragstart={() => selectPiece(x, y, true)}
                            ondragend={() => selectedPos = null}
                            onclick={() => selectPiece(x, y)}
                        >
                            <!-- svelte-ignore a11y_missing_attribute -->
                            <img src={PieceAssets.get(piece.type)} draggable="false" class:black={piece.color === Color.BLACK} />
                        </div>
                    {/if}
                </div>
            {/each}
        </div>
    {/each}
    <MovesComponent flipped={color === Color.BLACK} moves={moves} />
    <PromotionComponent board={board} color={color} disableMoves={disableMoves} onPromote={onPromote} />
</div>

<style>
    .root {
        position: relative;
        height: 100%;
        aspect-ratio: 1;
        display: flex;
        flex-direction: column;
        border-radius: 0.25rem;
        overflow: hidden;
    }
    .root.flipped {
        flex-direction: column-reverse;
    }

    .row {
        flex: 1;
        display: flex;
    }
    .flipped .row {
        flex-direction: row-reverse;
    }

    .tile {
        flex: 1;
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;
        background-color: #bcd;
    }
    .row:nth-child(odd) .tile:nth-child(even), .row:nth-child(even) .tile:nth-child(odd) {
        background-color: #9ab;
    }
    .tile:has(.piece.selected) {
        background-color: #db6 !important;
    }

    .piece {
        height: 100%;
        aspect-ratio: 1;
    }

    .indicator {
        position: absolute;
        width: 40%;
        height: 40%;
        background-color: #0004;
        border-radius: 100%;
        z-index: 3;
        backdrop-filter: invert(0.3);
    }

    img.black {
        filter: invert(1);
    }
</style>