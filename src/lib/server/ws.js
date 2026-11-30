import { WebSocketServer } from 'ws';

import { SERVER_PORT, CLIENT_URL } from '$app/env/public';

import Server from '#lib/server/server.js';
import Client from '#lib/server/client.js';
import defaultConfig from '#lib/shared/config.js';
import { VotingStyle } from '#lib/shared/enums.js';

export default function() {
    if (globalThis._ws) globalThis._ws.close();
    const ws = new WebSocketServer({ 
        port: SERVER_PORT
    });
    globalThis._ws = ws;

    const server = new Server();

    ws.on('connection', (socket, req) => {
        let url;
        try {
            url = new URL(req.url, CLIENT_URL);
        } catch (e) {
            console.warn("Invalid URL: ", e);
            socket.close(1007);
            return;
        }

        const id = url.searchParams.get('id');
        if (id) {
            if (!server.lobbiesById.has(id)) {
                socket.close(1007);
                return;
            }
            server.addClient(new Client(socket), server.lobbiesById.get(id));
        } else {
            const config = {...defaultConfig};
            
            if (url.searchParams.has('moveCooldownDuration')) {
                let moveCooldownDuration = Number(url.searchParams.get('moveCooldownDuration'));
                if (!isNaN(moveCooldownDuration)) {
                    config.moveCooldownDuration = Math.max(5, Math.min(moveCooldownDuration, 30));
                }
            }
            if (url.searchParams.has('votingStyle')) {
                let votingStyle = Number(url.searchParams.get('votingStyle'));
                if (Object.values(VotingStyle).includes(votingStyle)) {
                    config.votingStyle = votingStyle;
                }
            }
            if (url.searchParams.has('sendMovesToEveryone') && url.searchParams.get('sendMovesToEveryone') === 'true') {
                config.sendMovesToEveryone = true;
            }
            if (url.searchParams.has('allowChangingMoves') && url.searchParams.get('allowChangingMoves') === 'false') {
                config.allowChangingMoves = false;
            }
            if (url.searchParams.has('passantAll') && url.searchParams.get('passantAll') === 'true') {
                config.passantAll = true;
            }

            const lobby = server.addLobby(config);
            server.addClient(new Client(socket), lobby);
        }
    });

    console.log("websocket started");
}