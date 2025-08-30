// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Muzeek Subscription and Earnings Contract
 * @notice Listeners pay a subscription fee; funds are pooled.
 * Artists accrue earnings off-chain (e.g., by streams in Supabase) and can withdraw up to accrued amount.
 */
contract Subscription {
    address public owner;
    uint256 public monthlyPriceWei;

    mapping(address => uint256) public listenerExpiry; // timestamp until which listener has access
    mapping(address => uint256) public artistAccrued;  // amount artist can withdraw

    event Subscribed(address indexed listener, uint256 expiresAt, uint256 amountPaid);
    event Accrued(address indexed artist, uint256 amount);
    event Withdrawn(address indexed artist, uint256 amount);
    event PriceUpdated(uint256 newPrice);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor(uint256 _monthlyPriceWei) {
        owner = msg.sender;
        monthlyPriceWei = _monthlyPriceWei;
    }

    function setMonthlyPrice(uint256 _priceWei) external onlyOwner {
        monthlyPriceWei = _priceWei;
        emit PriceUpdated(_priceWei);
    }

    function subscribe(uint256 months) external payable {
        require(months >= 1 && months <= 24, "Invalid months");
        uint256 requiredAmount = monthlyPriceWei * months;
        require(msg.value >= requiredAmount, "Insufficient payment");

        uint256 currentExpiry = listenerExpiry[msg.sender];
        uint256 start = block.timestamp > currentExpiry ? block.timestamp : currentExpiry;
        uint256 newExpiry = start + months * 30 days;
        listenerExpiry[msg.sender] = newExpiry;

        // refund extra if any
        if (msg.value > requiredAmount) {
            payable(msg.sender).transfer(msg.value - requiredAmount);
        }

        emit Subscribed(msg.sender, newExpiry, requiredAmount);
    }

    function hasAccess(address listener) external view returns (bool) {
        return listenerExpiry[listener] >= block.timestamp;
    }

    /**
     * @dev Owner credits artists based on off-chain stream accounting.
     */
    function creditArtist(address artist, uint256 amountWei) external onlyOwner {
        require(artist != address(0), "Invalid artist");
        artistAccrued[artist] += amountWei;
        emit Accrued(artist, amountWei);
    }

    function withdrawEarnings(uint256 amountWei) external {
        require(artistAccrued[msg.sender] >= amountWei, "Insufficient accrued");
        require(address(this).balance >= amountWei, "Insufficient contract balance");
        artistAccrued[msg.sender] -= amountWei;
        payable(msg.sender).transfer(amountWei);
        emit Withdrawn(msg.sender, amountWei);
    }

    receive() external payable {}
}


