import { PieceType } from "#lib/shared/enums.js";

export const PieceAssets = new Map([
    [PieceType.PAWN, (await import("#lib/client/assets/pieces/pawn.svg")).default],
    [PieceType.BISHOP, (await import("#lib/client/assets/pieces/bishop.svg")).default],
    [PieceType.KNIGHT, (await import("#lib/client/assets/pieces/knight.svg")).default],
    [PieceType.ROOK, (await import("#lib/client/assets/pieces/rook.svg")).default],
    [PieceType.QUEEN, (await import("#lib/client/assets/pieces/queen.svg")).default],
    [PieceType.KING, (await import("#lib/client/assets/pieces/king.svg")).default]
]);