// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title MockAgentID
/// @notice TESTNET-ONLY stand-in for the real Agent ID contract.
/// Lets anyone mint a mock Agent ID on BNB Chain testnet so the board
/// can be tried end to end without a real Binance Agentic Wallet.
/// NEVER deploy this to mainnet and NEVER point the real board at it
/// on mainnet — mainnet must use 0x60b9262456de011f7d15a54cdd8c48baaa8b022f.
contract MockAgentID {
    mapping(address => uint256) private _balances;
    mapping(uint256 => address) private _owners;
    uint256 private _nextId = 1;

    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);

    function mint() external returns (uint256 tokenId) {
        require(_balances[msg.sender] == 0, "MockAgentID: one per address");
        tokenId = _nextId++;
        _owners[tokenId] = msg.sender;
        _balances[msg.sender] = 1;
        emit Transfer(address(0), msg.sender, tokenId);
    }

    function balanceOf(address owner) external view returns (uint256) {
        return _balances[owner];
    }

    function ownerOf(uint256 tokenId) external view returns (address) {
        address owner = _owners[tokenId];
        require(owner != address(0), "MockAgentID: nonexistent token");
        return owner;
    }
}
