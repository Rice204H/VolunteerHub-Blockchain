// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract VolunteerCoin is ERC20, Ownable {
    constructor() ERC20("Volunteer Coin", "VLC") Ownable(msg.sender) {
        // Mint 1 triệu coin cho người deploy (Admin/Platform) để phân phối
        _mint(msg.sender, 1000000 * 10 ** decimals());
    }

    // Hàm mint thêm nếu cần (chỉ owner)
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}