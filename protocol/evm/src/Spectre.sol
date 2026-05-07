// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

/// @title Spectre — EDX stablecoin-style ERC-20 (ticker XPS).
/// @dev Minimal ERC-20 for local/dev. `drip` is restricted to common local chain IDs only.
contract Spectre {
    string public constant name = "Spectre";
    string public constant symbol = "XPS";
    uint8 public constant decimals = 18;

    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    error DripDisabled();

    /// @param wholeTokens Initial supply in whole XPS (18 decimals applied internally), minted to `msg.sender`.
    constructor(uint256 wholeTokens) {
        _mint(msg.sender, wholeTokens * (10 ** uint256(decimals)));
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 allowed = allowance[from][msg.sender];
        if (allowed != type(uint256).max) {
            allowance[from][msg.sender] = allowed - amount;
        }
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
        return true;
    }

    /// @notice Mint 1,000,000 XPS to caller (local chains only — Anvil 31337 / common dev 1337).
    function drip() external {
        uint256 id = block.chainid;
        if (id != 31337 && id != 1337) revert DripDisabled();
        _mint(msg.sender, 1_000_000 * (10 ** uint256(decimals)));
    }

    function _mint(address to, uint256 amount) internal {
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
    }
}
