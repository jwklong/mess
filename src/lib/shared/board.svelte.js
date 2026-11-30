import { Color, PieceType } from "#lib/shared/enums.js";

import serverHelper from "#lib/shared/server-helper";
serverHelper();

/**
 * @typedef {Object} Move
 * @property {number} x
 * @property {number} y
 * @property {number} nx
 * @property {number} ny
 * @property {PieceType?} promotion
 * @property {boolean?} passant
 * @property {number?} castling
 */

export default class Board {
    constructor() {
        /**
         * [7][0] a1, [0][0] a8, [0][7] h8, [7][7] h1
         * @type {Array<Piece?>[]}
         */
        this.board = $state([
            ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'].map(v => new Piece(v, Color.BLACK)),
            ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'].map(v => new Piece(v, Color.BLACK)),
            Array(8).fill(null),
            Array(8).fill(null),
            Array(8).fill(null),
            Array(8).fill(null),
            ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'].map(v => new Piece(v, Color.WHITE)),
            ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'].map(v => new Piece(v, Color.WHITE)),
        ]);

        /** @type {Move[]} */
        this.moves = [];

        /** @type {Color} */
        this.turn = $state(Color.WHITE);
        this.outcome = $state(Color.UNKNOWN);

        this.isPromoting = $state(false);
        this.promotionVotes = $state({
            [PieceType.BISHOP]: 0,
            [PieceType.KNIGHT]: 0,
            [PieceType.ROOK]: 0,
            [PieceType.QUEEN]: 0
        });

        // config
        this.passantAll = false;
    }

    /**
     * @param {number} x 
     * @param {number} y 
     * @returns {Move[]}
     */
    getPossibleMoves(x, y) {
        const piece = this.board[y][x];
        if (!piece) return [];

        const moves = [];
        const addMove = (nx, ny, captures = false, onlyCaptures = false, options = {}) => {
            if (nx < 0 || nx > 7 || ny < 0 || ny > 7) return true;
            if (!captures && this.board[ny][nx]) return true;
            if (captures && this.board[ny][nx] && this.board[ny][nx].color === piece.color) return true;
            if (onlyCaptures && !this.board[ny][nx]) return false;
            moves.push({ x, y, nx, ny, ...options });
            return !!this.board[ny][nx];
        }
        const addTraversal = (dx, dy) => {
            let i = 1;
            while (!addMove(x + dx * i, y + dy * i, true)) {
                i++;
            }
        }
        const addCastling = (dx) => {
            let px = x;
            while (true) {
                px += dx;
                if (px < 0 || px > 7) return;
                
                const piece = this.board[y][px];
                if (piece) {
                    if (piece.type !== PieceType.ROOK || piece.hasMoved) return;
                    if (piece.type === PieceType.ROOK) {
                        addMove(x + dx * 2, y, false, false, {castling: px});
                        return;
                    }
                };
            }
        }
        switch (piece.type) {
            case PieceType.PAWN:
                let obstructs = addMove(x, y + (piece.color === Color.WHITE ? -1 : 1));
                if (!piece.hasMoved && !obstructs) addMove(x, y + (piece.color === Color.WHITE ? -2 : 2));

                addMove(x - 1, y + (piece.color === Color.WHITE ? -1 : 1), true, true);
                addMove(x + 1, y + (piece.color === Color.WHITE ? -1 : 1), true, true);

                // en passant
                if (x > 0 && this.board[y][x - 1] && this.board[y][x - 1].passantable) {
                    addMove(x - 1, y + (piece.color === Color.WHITE ? -1 : 1), false, false, {passant: true})
                }
                if (x < 7 && this.board[y][x + 1] && this.board[y][x + 1].passantable) {
                    addMove(x + 1, y + (piece.color === Color.WHITE ? -1 : 1), false, false, {passant: true})
                }

                break;
            case PieceType.BISHOP:
                addTraversal(1, 1);
                addTraversal(-1, 1);
                addTraversal(1, -1);
                addTraversal(-1, -1);

                break;
            case PieceType.KNIGHT:
                addMove(x + 2, y + 1, true);
                addMove(x + 2, y - 1, true);
                addMove(x - 2, y + 1, true);
                addMove(x - 2, y - 1, true);

                addMove(x + 1, y + 2, true);
                addMove(x + 1, y - 2, true);
                addMove(x - 1, y + 2, true);
                addMove(x - 1, y - 2, true);

                break;
            case PieceType.ROOK:
                addTraversal(1, 0);
                addTraversal(0, 1);
                addTraversal(-1, 0);
                addTraversal(0, -1);

                break;
            case PieceType.QUEEN:
                // bishop movements
                addTraversal(1, 1);
                addTraversal(-1, 1);
                addTraversal(1, -1);
                addTraversal(-1, -1);

                // rook movements
                addTraversal(1, 0);
                addTraversal(0, 1);
                addTraversal(-1, 0);
                addTraversal(0, -1);

                break;
            case PieceType.KING:
                addMove(x + 1, y, true);
                addMove(x + 1, y + 1, true);
                addMove(x, y + 1, true);
                addMove(x - 1, y + 1, true);
                addMove(x - 1, y, true);
                addMove(x - 1, y - 1, true);
                addMove(x, y - 1, true);
                addMove(x + 1, y - 1, true);

                if (!piece.hasMoved) {
                    addCastling(-1);
                    addCastling(1);
                }

                break;
        }

        return moves;
    }

    /**
     * @param {Move} move 
     */
    makeMove(move) {
        if (this.isPromoting) { // special
            this.moves[this.moves.length - 1] = move.promotion;
            this.board[move.ny][move.nx] = new Piece(move.promotion, this.board[move.ny][move.nx].color, true);

            this.isPromoting = false;
            this.resetPromotionVotes();
            this.turn = this.turn === Color.WHITE ? Color.BLACK : Color.WHITE;
            return;
        }

        this.board.forEach(row => row.forEach(piece => {if (piece) { piece.passantable = false }}));

        const piece = this.board[move.y][move.x];
        let takenPiece = this.board[move.ny][move.nx];

        if ((piece.type === PieceType.PAWN || this.passantAll) && !piece.hasMoved) {
            piece.passantable = true;
        }

        piece.hasMoved = true;

        this.board[move.ny][move.nx] = piece;

        this.board[move.y][move.x] = null;

        if (move.passant) {
            takenPiece = this.board[move.y][move.nx];
            this.board[move.y][move.nx] = null;
        }

        if (move.castling !== undefined) {
            this.board[move.ny][move.nx + Math.sign(move.x - move.castling)] = this.board[move.ny][move.castling];
            this.board[move.ny][move.castling] = null;
        }

        if (takenPiece && takenPiece.type === PieceType.KING) {
            this.outcome = takenPiece.color === Color.WHITE ? Color.BLACK : Color.WHITE;
        }

        this.moves.push(move);

        if (piece.type === PieceType.PAWN && (move.ny === 0 || move.ny === 7)) {
            this.isPromoting = true;
        } else {
            this.turn = this.turn === Color.WHITE ? Color.BLACK : Color.WHITE;
        }
    }

    /**
     * @param {Move} move
     * @param {Color} color 
     * @returns {boolean}
     */
    validateMove(move, color) {
        if (
            !this.canMakeMove(color) ||
            typeof move !== "object" || move === null ||
            typeof move.x !== "number" || typeof move.y !== "number" ||
            typeof move.nx !== "number" || typeof move.ny !== "number" ||
            !(typeof move.passant === "boolean" || typeof move.passant === "undefined") ||
            !(typeof move.castling === "number" || typeof move.castling === "undefined") ||
            this.board[move.y][move.x].color !== color
        ) return false;

        return this.getPossibleMoves(move.x, move.y).some(v => Board.movesEqual(v, move));
    }

    /**
     * @param {Move} a
     * @param {Move} b
     * @returns {boolean}
     */
    static movesEqual(a, b) {
        return a.x === b.x && a.y === b.y &&
            a.nx === b.nx && a.ny === b.ny &&
            a.passant === b.passant &&
            a.castling === b.castling;
    }

    resetPromotionVotes() {
        for (let piece in this.promotionVotes) {
            this.promotionVotes[piece] = 0;
        }
    }

    resetAll() {
        this.board = [
            ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'].map(v => new Piece(v, Color.BLACK)),
            ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'].map(v => new Piece(v, Color.BLACK)),
            Array(8).fill(null),
            Array(8).fill(null),
            Array(8).fill(null),
            Array(8).fill(null),
            ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'].map(v => new Piece(v, Color.WHITE)),
            ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'].map(v => new Piece(v, Color.WHITE)),
        ];

        this.moves = [];

        this.turn = Color.WHITE;
        this.outcome = Color.UNKNOWN;

        this.isPromoting = false;
        this.promotionVotes = {
            [PieceType.BISHOP]: 0,
            [PieceType.KNIGHT]: 0,
            [PieceType.ROOK]: 0,
            [PieceType.QUEEN]: 0
        };
    }

    /**
     * @param {Color} color 
     */
    canMakeMove(color) {
        return this.turn === color && this.outcome === Color.UNKNOWN && !this.isPromoting;
    }

    /**
     * @param {Color} color
     * @param {PieceType} piece 
     */
    canMakePromote(color, piece) {
        return this.turn === color && this.outcome === Color.UNKNOWN && this.isPromoting && this.promotionVotes[piece] !== undefined;
    }
}

export class Piece {
    /**
     * @param {PieceType} type
     * @param {Color} color
     * @param {boolean} hasMoved
     */
    constructor(type, color, hasMoved = false) {
        this.type = type;
        this.color = color;
        this.hasMoved = hasMoved;
        this.passantable = false;
    }
}