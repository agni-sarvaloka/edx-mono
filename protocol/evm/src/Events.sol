// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

library Events {
    event LifecycleEvent(
        string chain,
        string module,
        string action,
        bytes32 entityId
    );
}
