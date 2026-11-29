/** @enum {number} */
export const Color = {
    UNKNOWN: -1,
    WHITE: 0,
    BLACK: 1
};

/** @enum {string} */
export const PieceType = {
    PAWN: 'P',
    BISHOP: 'B',
    KNIGHT: 'N',
    ROOK: 'R',
    QUEEN: 'Q',
    KING: 'K'
};

/** @enum {string} */
export const SharedEvent = {
    CLIENT_DATA: 'CLIENT_DATA',
    UPDATE_PLAYERS: 'UPDATE_PLAYERS',
    VOTE_MOVE: 'VOTE_MOVE',
    VOTE_PROMOTION: 'VOTE_PROMOTION',
    MAKE_MOVE: 'MAKE_MOVE',
    RESET_BOARD: 'RESET_BOARD'
};

/** @enum {number} */
export const VotingStyle = {
    RANDOM: 0,
    GREATEST: 1
};