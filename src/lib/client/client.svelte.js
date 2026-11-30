import bindAll from "lodash.bindall";

import Board from "#lib/shared/board.svelte.js";
/** @typedef {import("#lib/shared/board.svelte.js").Move} Move */
import { Color, PieceType, SharedEvent } from "#lib/shared/enums.js";
import defaultConfig from "#lib/shared/config.js";

import { SERVER_URL } from '$app/env/public';

export default class Client {
    /**
     * @param {WebSocket} socket
     * @param {string} lobbyId
     */
    constructor(socket, lobbyId) {
        this.socket = socket;
        this.lobbyId = lobbyId;

        bindAll(this, [
            'sendVoteMove',
            'sendVotePromotion'
        ]);

        this.board = new Board();
        this.voteMoves = $state([]);
        this.madeMove = $state(false);

        /** @type {Color} */
        this.color = $state(Color.WHITE);

        this.whitePlayers = $state(0);
        this.blackPlayers = $state(0);

        this.timerTimeout = $state(0);

        this.config = $state(defaultConfig);

        this.socket.addEventListener('message', (event) => {
            const data = JSON.parse(event.data);
            console.debug(data);
            switch (data.opcode) {
                case SharedEvent.UPDATE_PLAYERS:
                    this.handlePlayersUpdate(data);
                    break;
                case SharedEvent.VOTE_MOVE:
                    this.handleVoteMove(data);
                    break;
                case SharedEvent.VOTE_PROMOTION:
                    this.handleVotePromotion(data);
                    break;
                case SharedEvent.MAKE_MOVE:
                    this.handleMakeMove(data);
                    break;
                case SharedEvent.RESET_BOARD:
                    this.handleResetBoard(data);
                    break;
                default:
                    console.error("Invalid opcode: ", data.opcode);
            }
        });
    }

    static create(id, config) {
        return new Promise((resolve, reject) => {
            const socket = new WebSocket(`${SERVER_URL}/${id ? `?id=${id}` : '?' + Object.entries(config).map(([k, v]) => `${k}=${v}`).join('&')}`);
            const onError = (event) => {
                reject("Failed");
            };
            socket.addEventListener('close', onError);
            socket.addEventListener('error', onError);
            socket.addEventListener('message', (event) => {
                const data = JSON.parse(event.data);
                if (data.opcode !== SharedEvent.CLIENT_DATA) reject("Failed");
                const client = new Client(socket, data.lobbyId);
                client.color = data.color;
                client.whitePlayers = data.whitePlayers;
                client.blackPlayers = data.blackPlayers;
                data.moves.forEach(move => client.board.makeMove(move));

                client.config = data.config;
                client.board.passantAll = client.config.passantAll;

                socket.removeEventListener('close', onError);
                socket.removeEventListener('error', onError);

                resolve(client);
            }, {once: true});
        })
    }

    handlePlayersUpdate(data) {
        this.whitePlayers = data.whitePlayers;
        this.blackPlayers = data.blackPlayers;
    }

    /**
     * @param {Move} move 
     */
    sendVoteMove(move) {
        this.madeMove = true;
        this.socket.send(JSON.stringify({
            opcode: SharedEvent.VOTE_MOVE,
            move
        }))
    }

    /**
     * @param {PieceType} piece
     */
    sendVotePromotion(piece) {
        this.madeMove = true;
        this.socket.send(JSON.stringify({
            opcode: SharedEvent.VOTE_PROMOTION,
            piece
        }))
    }

    handleVoteMove(data) {
        this.voteMoves = data.moves;
        this.timerTimeout = data.timeout === 0 ? 0 : (data.timeout + Date.now());
    }

    handleVotePromotion(data) {
        this.board.promotionVotes = data.votes;
        this.timerTimeout = data.timeout === 0 ? 0 : (data.timeout + Date.now());
    }

    handleMakeMove(data) {
        this.madeMove = false;
        this.voteMoves = [];
        this.board.resetPromotionVotes();
        this.board.makeMove(data.move);
        this.timerTimeout = 0;
    }

    handleResetBoard(data) {
        this.madeMove = false;
        this.board.resetAll();
        this.voteMoves = [];
        this.color = data.color;
        this.timerTimeout = 0;
    }
}