// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Events} from "./Events.sol";

contract FeeRouter {
    function routeFee(bytes32 marketId) external payable {
        require(msg.value > 0, "fee required");
        emit Events.LifecycleEvent("evm", "fee_router", "fee_routed", marketId);
    }
}
