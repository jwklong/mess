import { VotingStyle } from "./enums";

const defaultConfig = {
    moveCooldownDuration: 10,
    votingStyle: VotingStyle.GREATEST,
    sendMovesToEveryone: false,
    allowChangingMoves: true,

    passantAll: false,

    // private configuration
    persistent: false
};

export default defaultConfig;