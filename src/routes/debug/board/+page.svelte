<script>
    import BoardComponent from "#lib/client/components/BoardComponent.svelte";

    import Board from "#lib/shared/board.svelte.js";
    /** @typedef {import("#lib/shared/board.svelte.js").Move} Move */
    import { Color, PieceType } from "#lib/shared/enums.js";
    
    const board = new Board();
    let color = $state(Color.WHITE);
    /** @type {Move[]} */
    let moves = $state([]);
    
    /**
     * @param {Move} move
     */
    function onMove(move) {
        moves.push(move);
    }

    /**
     * @param {PieceType} piece
     */
    function onPromote(piece) {
        board.promotionVotes[piece] += 1;
    }

    function makeMove() {
        if (board.outcome !== Color.UNKNOWN) return;

        if (board.isPromoting) {
            board.makeMove({...board.moves[board.moves.length - 1], promotion: PieceType.QUEEN});
        }

        if (moves.length === 0) return;
        board.makeMove(moves[moves.length - 1]);
        moves = [];
    }

    function swapTeams() {
        color = color === Color.WHITE ? Color.BLACK : Color.WHITE;
    }

    function resetBoard() {
        board.resetAll();
        moves = [];
    }
</script>

<button onclick={makeMove}>Make move</button>
<button onclick={swapTeams}>Swap teams</button>
<button onclick={resetBoard}>Reset board</button>
<div class="board">
    <BoardComponent board={board} color={color} moves={moves} onMove={onMove} onPromote={onPromote} />
</div>

<style>
    .board {
        position: absolute;
        top: calc(50vh - 256px);
        left: calc(50vw - 256px);
        width: 512px;
        height: 512px;
    }
</style>