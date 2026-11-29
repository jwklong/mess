<script>
    import Board from "#lib/shared/board.svelte.js";
    /** @typedef {import("#lib/shared/board.svelte.js").Move} Move */

    /** @type {{
     *      containerSize?: number,
     *      flipped?: boolean,
     *      moves: Move[]
     * }} */
    let {containerSize = 512, flipped = false, moves} = $props();

    const minOpacity = 0.2;
    const maxOpacity = 0.7;
    const tileSize = 512 / 8;

    let mergedMoves = $derived.by(() => {
        /** @type {Array<[Move, number]>}*/
        let result = [];
        for (let move of moves) {
            let index = result.findIndex(v => Board.movesEqual(v[0], move));
            if (index !== -1) {
                result[index][1] += 1;
            } else {
                result.push([move, 1]);
            }
        }
        return result;
    });
</script>

<svg class:flipped={flipped} viewBox="0 0 {containerSize} {containerSize}" xmlns="http://www.w3.org/2000/svg">
    <defs>
        <marker
            id="arrow"
            viewBox="0 0 8 10"
            refX="5"
            refY="5"
            markerWidth="3"
            markerHeight="3"
            orient="auto-start-reverse"
        >
            <path d="M 0 0 L 8 5 L 0 10 z" fill="#3a3" />
        </marker>
    </defs>

    {#each mergedMoves as [move, amount]}
        <line
            x1={(move.x + 0.5) * tileSize}
            y1={(move.y + 0.5) * tileSize}
            x2={(move.nx + 0.5) * tileSize}
            y2={(move.ny + 0.5) * tileSize}
            stroke="#3a3"
            stroke-width="10"
            stroke-linecap="round"
            opacity={minOpacity + (maxOpacity - minOpacity) * amount / moves.length}
            marker-end="url(#arrow)"
        />
    {/each}
</svg>

<style>
    svg {
        position: absolute;
        top: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
    }
    svg.flipped {
        transform: rotate(180deg);
    }
</style>