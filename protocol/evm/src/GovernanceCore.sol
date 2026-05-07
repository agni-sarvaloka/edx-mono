// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Events} from "./Events.sol";

contract GovernanceCore {
    uint256 public proposalCount;

    function createProposal(bytes32 proposalId) external {
        proposalCount += 1;
        emit Events.LifecycleEvent("evm", "governance", "proposal_created", proposalId);
    }
}
