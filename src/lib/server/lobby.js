import { EventEmitter } from "node:events";
import bindAll from "lodash.bindall";

import Client from "#lib/server/client.js";
import { Color, PieceType, VotingStyle } from "#lib/shared/enums.js";
import Board from "#lib/shared/board.svelte.js";
/** @typedef {import("#lib/shared/board.svelte.js").Move} Move */
import defaultConfig from "#lib/shared/config.js";

export default class Lobby extends EventEmitter {
    /**
     * @param {string} id
     */
    constructor(id, config = {}) {
        super();
                
        bindAll(this, [
            'addClient',
            'removeClient',
            'sendPlayersUpdate',
            'sendBoardUpdate',
            'resetAll'
        ]);

        this.board = new Board();
        /** @type {Map<Client, Move>} */
        this.moveVotes = new Map();
        /** @type {Map<Client, PieceType>} */
        this.promotionVotes = new Map();

        /** @type {Set<Client>} */
        this.clients = new Set();
        this.id = id;

        this.updateCooldown = null;
        this.updateCooldownDuration = 0.5 * 1000;
        this.moveCooldown = null;
        this.moveCooldownTimeout = 0;

        this.config = {
            ...defaultConfig,
            ...config
        };

        if (this.config.passantAll) this.board.passantAll = true;
    }

    static CLIENT_ADDED = 'CLIENT_ADDED'
    static CLIENT_REMOVED = 'CLIENT_REMOVED'
    static LOBBY_EMPTY = 'LOBBY_EMPTY'

    /**
     * @param {Client} client
     */
    addClient(client) {
        this.clients.add(client);
        client.lobby = this;

        this.sendPlayersUpdate(client);

        this.emit(Lobby.CLIENT_ADDED, client);
        client.addListener(Client.DISCONNECTED, this.removeClient);
    }

    /**
     * @param {Client} client
     */
    removeClient(client) {
        this.clients.delete(client);
        this.moveVotes.delete(client);
        this.promotionVotes.delete(client);
        client.lobby = null;

        this.emit(Lobby.CLIENT_REMOVED, client);
        client.removeListener(Client.DISCONNECTED, this.removeClient);

        if (this.board.isPromoting ? (this.promotionVotes.size === 0) : (this.moveVotes.size === 0)) {
            clearTimeout(this.moveCooldown);
            this.moveCooldown = null;
            this.moveCooldownTimeout = 0;
        }

        this.sendPlayersUpdate();
        this.sendBoardUpdate();

        if (this.clients.size === 0 && !this.config.persistent) this.emit(Lobby.LOBBY_EMPTY, this);
    }

    /**
     * @returns {{[key: Color]: number}}
     */
    getTeamCount() {
        let result = {
            [Color.WHITE]: 0,
            [Color.BLACK]: 0
        };

        for (let client of this.clients) {
            result[client.color] += 1;
        }

        return result;
    }

    /**
     * @param {Client?} addedClient 
     */
    sendPlayersUpdate(addedClient) {
        const teams = this.getTeamCount();
        this.clients.forEach(v => v !== addedClient && v.sendPlayersUpdate(teams[Color.WHITE], teams[Color.BLACK]));
    }

    requestBoardUpdate() {
        if (this.updateCooldown !== null) return;

        const allVoted = (this.board.isPromoting ? this.promotionVotes : this.moveVotes).size === this.getTeamCount()[this.board.turn];
        if (!this.moveCooldown || (allVoted && (this.moveCooldownTimeout - Date.now()) > this.config.moveCooldownDuration * 1000 / 5)) {
            if (this.moveCooldown) clearTimeout(this.moveCooldown);
            this.moveCooldown = setTimeout(() => {
                if (this.board.isPromoting) {
                    switch (this.config.votingStyle) {
                        case VotingStyle.RANDOM:
                            const votes = Array.from(this.promotionVotes.values());
                            this.makeMove({...this.board.moves[this.board.moves.length - 1], promotion: votes[Math.floor(Math.random() * votes.length)]});
                            break;
                        case VotingStyle.GREATEST:
                            for (let piece of this.promotionVotes.values()) {
                                this.board.promotionVotes[piece] += 1;
                            }
                            const vote = Object.entries(this.board.promotionVotes).sort((a, b) => b[1] - a[1])[0][0];
                            this.makeMove({...this.board.moves[this.board.moves.length - 1], promotion: vote});
                            break;
                    }
                } else {
                    switch (this.config.votingStyle) {
                        case VotingStyle.RANDOM:
                            const votes = Array.from(this.moveVotes.values());
                            this.makeMove(votes[Math.floor(Math.random() * votes.length)]);
                            break;
                        case VotingStyle.GREATEST:
                            const mergedVotes = [];
                            for (let move of this.moveVotes.values()) {
                                let index = mergedVotes.findIndex(v => Board.movesEqual(v[0], move));
                                if (index !== -1) {
                                    mergedVotes[index][1] += 1;
                                } else {
                                    mergedVotes.push([move, 1]);
                                }
                            }
                            const vote = mergedVotes.sort((a, b) => b[1] - a[1])[0][0];
                            this.makeMove(vote);
                            break;
                    }
                }
            }, this.config.moveCooldownDuration * 1000 / (allVoted ? 5 : 1));
            this.moveCooldownTimeout = Date.now() + this.config.moveCooldownDuration * 1000 / (allVoted ? 5 : 1);
        }

        this.sendBoardUpdate();

        this.updateCooldown = setTimeout(() => {
            this.updateCooldown = null;

            this.sendBoardUpdate();
        }, this.updateCooldownDuration);
    }

    sendBoardUpdate() {
        if (this.board.isPromoting) {
            this.board.resetPromotionVotes();
            for (let piece of this.promotionVotes.values()) {
                this.board.promotionVotes[piece] += 1;
            }
            this.clients.forEach(v => v.sendVotePromotion());
        } else {
            this.clients.forEach(v => v.sendVoteMove());
        }
    }

    makeMove(move) {
        if (this.updateCooldown) {
            clearTimeout(this.updateCooldown);
            this.updateCooldown = null;
        }

        if (this.moveCooldown) {
            clearTimeout(this.moveCooldown);
            this.moveCooldown = null;
            this.moveCooldownTimeout = 0;
        }

        this.board.makeMove(move);
        this.moveVotes.clear();
        this.promotionVotes.clear();

        this.clients.forEach(v => v.sendMakeMove(move));

        if (this.board.outcome !== Color.UNKNOWN) {
            setTimeout(this.resetAll, 10 * 1000);
        }
    }

    resetAll() {
        this.board.resetAll();
        const coinFlip = Math.random() > 0.5; // decides if white should have most players or black
        Array.from(this.clients).sort(_ => Math.random() - 0.5).forEach((v, i) => {
            v.color = (i < (this.clients.size / 2)) !== coinFlip ? Color.WHITE : Color.BLACK;
            v.sendResetBoard();
        });
        this.sendPlayersUpdate();
    }
}