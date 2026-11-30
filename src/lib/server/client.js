import { EventEmitter } from "node:events";
import { WebSocket } from "ws";
import bindAll from "lodash.bindall";

import Board from "#lib/shared/board.svelte.js";
/** @typedef {import("#lib/shared/board.svelte.js").Move} Move */
import { Color, SharedEvent } from "#lib/shared/enums.js";

export default class Client extends EventEmitter {
    /**
     * @param {WebSocket} socket
     */
    constructor(socket) {
        super();

        bindAll(this, [
            'disconnect',
            'sendClientData',
            'sendPlayersUpdate',
            'sendVoteMove',
            'sendVotePromotion',
            'sendMakeMove',
            'sendResetBoard'
        ]);

        this.socket = socket;
        this.disconnected = false;
        /** @type {import("#lib/server/lobby.js").default} */
        this.lobby = null;
        /** @type {Color} */
        this.color = null;
        
        this.socket.on('message', message => {
            let data;
            try {
                data = JSON.parse(message.toString());
            } catch (e) {
                console.error("Invalid message from client: ", e);
                return;
            }
            try {
                switch (data.opcode) {
                    case SharedEvent.VOTE_MOVE:
                        this.handleVoteMove(data.move);
                        break;
                    case SharedEvent.VOTE_PROMOTION:
                        this.handleVotePromotion(data.piece);
                        break;
                    default:
                        console.error("Invalid opcode: ", data.opcode);
                }
            } catch (e) {
                console.error("Failed to complete action: ", e);
            }
        });
        this.socket.on('close', () => {
            this.disconnect();
        });
    }

    static DISCONNECTED = 'DISCONNECTED'

    disconnect() {
        if (this.disconnected) return;
        this.disconnected = true;

        this.socket.close(1000);
        this.emit(Client.DISCONNECTED, this);
    }

    sendClientData() {
        const teams = this.lobby.getTeamCount();

        this.socket.send(JSON.stringify({
            opcode: SharedEvent.CLIENT_DATA,
            lobbyId: this.lobby.id,
            color: this.color,
            whitePlayers: teams[Color.WHITE],
            blackPlayers: teams[Color.BLACK],
            moves: this.lobby.board.moves,
            config: this.lobby.config
        }));

        if (this.lobby.board.isPromoting) {
            this.sendVotePromotion();
        } else {
            this.sendVoteMove();
        }
    }

    sendPlayersUpdate(w, b) {
        this.socket.send(JSON.stringify({
            opcode: SharedEvent.UPDATE_PLAYERS,
            whitePlayers: w,
            blackPlayers: b
        }));
    }

    /**
     * @param {Move} move 
     */
    handleVoteMove(move) {
        if (!this.lobby.board.validateMove(move, this.color) || (this.lobby.moveVotes.has(this) && !this.lobby.config.allowChangingMoves)) return;
        this.lobby.moveVotes.set(this, move);
        this.lobby.requestBoardUpdate();
    }

    /**
     * @param {PieceType} piece 
     */
    handleVotePromotion(piece) {
        if (!this.lobby.board.canMakePromote(this.color, piece) || (this.lobby.promotionVotes.has(this) && !this.lobby.config.allowChangingMoves)) return;
        this.lobby.promotionVotes.set(this, piece);
        this.lobby.requestBoardUpdate();
    }

    sendVoteMove() {
        const includesMoves = this.color === this.lobby.board.turn || this.lobby.config.sendMovesToEveryone;
        this.socket.send(JSON.stringify({
            opcode: SharedEvent.VOTE_MOVE,
            moves: includesMoves ? Array.from(this.lobby.moveVotes.values()) : [],
            timeout: Math.max(0, this.lobby.moveCooldownTimeout - Date.now())
        }));
    }

    sendVotePromotion() {
        this.socket.send(JSON.stringify({
            opcode: SharedEvent.VOTE_PROMOTION,
            votes: this.lobby.board.promotionVotes,
            timeout: Math.max(0, this.lobby.moveCooldownTimeout - Date.now())
        }));
    }

    /**
     * @param {Move} move 
     */
    sendMakeMove(move) {
        this.socket.send(JSON.stringify({
            opcode: SharedEvent.MAKE_MOVE,
            move
        }));
    }

    sendResetBoard() {
        this.socket.send(JSON.stringify({
            opcode: SharedEvent.RESET_BOARD,
            color: this.color
        }));
    }
}