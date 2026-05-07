// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Events} from "./Events.sol";

contract ReserveTreasury {
    mapping(uint256 => uint256) public epochAmount;

    function recordEpoch(uint256 epochId, uint256 amount) external {
        epochAmount[epochId] = amount;
        emit Events.LifecycleEvent("evm", "reserve_treasury", "epoch_recorded", bytes32(epochId));
    }
}
