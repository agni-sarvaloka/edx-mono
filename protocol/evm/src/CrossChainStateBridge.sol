// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Events} from "./Events.sol";

contract CrossChainStateBridge {
    mapping(bytes32 => bool) public consumedMessage;

    function receiveMessage(bytes32 messageId) external {
        require(!consumedMessage[messageId], "replay");
        consumedMessage[messageId] = true;
        emit Events.LifecycleEvent("evm", "bridge", "message_received", messageId);
    }
}
