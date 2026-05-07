// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Events} from "./Events.sol";
import {MarketRegistry} from "./MarketRegistry.sol";

/// @notice Entry point operators use from Factory UI: binds a deterministic market id to registry state.
contract MarketFactory {
    MarketRegistry public immutable registry;

    /// @dev Aligns loosely with lifecycle docs: listed (active) listings for demo protocol.
    uint8 public constant STATUS_LISTED = 4;

    constructor(address registry_) {
        registry = MarketRegistry(registry_);
    }

    function deployMarket(bytes32 marketId) external {
        registry.setStatus(marketId, STATUS_LISTED);
        emit Events.LifecycleEvent("evm", "market_factory", "market_deployed", marketId);
    }
}
