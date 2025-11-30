// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract VolunteerNFT is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    constructor() ERC721("Volunteer Certificate", "VCERT") Ownable(msg.sender) {}

    // Để đơn giản cho demo, ta bỏ modifier onlyOwner để Event Contract có thể gọi mint
    function mintCertificate(address recipient, string memory tokenURI)
        external
        returns (uint256)
    {
        uint256 tokenId = _nextTokenId++;
        _mint(recipient, tokenId);
        _setTokenURI(tokenId, tokenURI);
        return tokenId;
    }
}