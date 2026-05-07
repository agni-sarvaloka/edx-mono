// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Events} from "./Events.sol";

/// @notice Canonical lifecycle storage; only MarketFactory may write status.
contract MarketRegistry {
    address public immutable owner;
    address public marketFactory;

    mapping(bytes32 => uint8) public statusByMarket;

    error FactoryAlreadyBound();
    error OnlyOwner();
    error OnlyMarketFactory();
    error ZeroFactoryAddress();

    constructor() {
        owner = msg.sender;
    }

    function bindMarketFactory(address factory) external {
        if (msg.sender != owner) revert OnlyOwner();
        if (factory == address(0)) revert ZeroFactoryAddress();
        if (marketFactory != address(0)) revert FactoryAlreadyBound();
        marketFactory = factory;
    }

    /// @notice Called exclusively by MarketFactory after an on-chain market deployment step.
    function setStatus(bytes32 marketId, uint8 status) external {
        if (msg.sender != marketFactory) revert OnlyMarketFactory();
        statusByMarket[marketId] = status;
        emit Events.LifecycleEvent("evm", "market_registry", "status_updated", marketId);
    }
}
