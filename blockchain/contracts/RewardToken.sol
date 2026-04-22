// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title RewardToken
 * @notice ERC20 token used to reward GPU providers in the AI Training Marketplace.
 * @dev Minting is restricted to the contract owner (marketplace deployer).
 */
contract RewardToken is ERC20, Ownable {
    /// @notice Maximum supply cap: 1 billion tokens
    uint256 public constant MAX_SUPPLY = 1_000_000_000 * 10 ** 18;

    constructor() ERC20("AI Training Reward", "AITR") Ownable(msg.sender) {
        // Mint initial supply to deployer for marketplace seeding
        _mint(msg.sender, 100_000_000 * 10 ** 18);
    }

    /**
     * @notice Mint new tokens (only owner)
     * @param to Recipient address
     * @param amount Amount to mint (in wei)
     */
    function mint(address to, uint256 amount) external onlyOwner {
        require(totalSupply() + amount <= MAX_SUPPLY, "Exceeds max supply");
        _mint(to, amount);
    }
}
