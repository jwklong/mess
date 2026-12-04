import { EventEmitter } from "node:events";
import bindAll from "lodash.bindall";

import Client from "#lib/server/client.js";
import Lobby from "#lib/server/lobby.js";
import { Color } from "#lib/shared/enums.js";

export default class Server extends EventEmitter {
    constructor() {
        super();
        
        bindAll(this, [
            'addClient',
            'removeClient',
            'closeLobby'
        ]);

        /** @type {Set<Client>} */
        this.clients = new Set();
        /** @type {Set<Lobby>} */
        this.lobbies = new Set();
        /** @type {Map<string, Lobby>} */
        this.lobbiesById = new Map();

        const publicLobby = new Lobby("public", {persistent: true});
        this.lobbies.add(publicLobby);
        this.lobbiesById.set("public", publicLobby);
    }

    static CLIENT_ADDED = 'CLIENT_ADDED'
    static CLIENT_REMOVED = 'CLIENT_REMOVED'
    static LOBBY_ADDED = 'LOBBY_ADDED'
    static LOBBY_REMOVED = 'LOBBY_REMOVED'
    
    /**
     * @param {Object} config
     * @returns {Lobby}
     */
    addLobby(config) {
        let id;
        do {
            id = Math.floor(Math.random() * 1000000).toString().padStart(6, "0");
        } while (this.lobbiesById.has(id));

        const lobby = new Lobby(id, config);
        this.lobbies.add(lobby);
        this.lobbiesById.set(id, lobby);
        lobby.addListener(Lobby.LOBBY_EMPTY, this.closeLobby);

        this.emit(Server.LOBBY_ADDED, lobby);

        return lobby;
    }

    /**
     * @param {Client} client
     * @param {Lobby} lobby
     */
    addClient(client, lobby) {
        this.clients.add(client);

        const compare = Array.from(lobby.clients).reduce((o, v) => o + (v.color === Color.WHITE ? 1 : -1), 0);
        client.color = compare < 0 ? Color.WHITE : (compare > 0 ? Color.BLACK : Math.round(Math.random()));
        lobby.addClient(client);

        this.emit(Server.CLIENT_ADDED, client);
        client.addListener(Client.DISCONNECTED, this.removeClient);
        client.sendClientData();
    }

    /**
     * @param {Client} client
     */
    removeClient(client) {
        this.clients.delete(client);

        this.emit(Server.CLIENT_REMOVED, client);
        client.removeListener(Client.DISCONNECTED, this.removeClient);
    }

    /**
     * @param {Lobby} lobby
     */
    closeLobby(lobby) {
        this.lobbies.delete(lobby);
        this.lobbiesById.delete(lobby.id);

        clearTimeout(lobby.updateCooldown);
        clearTimeout(lobby.moveCooldown);
        lobby.clients.forEach(this.removeClient);
        
        lobby.removeListener(Lobby.LOBBY_EMPTY, this.closeLobby);
    }
}