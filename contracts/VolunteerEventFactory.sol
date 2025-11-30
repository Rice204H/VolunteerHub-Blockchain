// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
import "./VolunteerEvent.sol";

contract VolunteerEventFactory {
    address[] public deployedEvents;
    address public coinContract;
    address public nftContract;

    constructor(address _coinContract, address _nftContract) {
        coinContract = _coinContract;
        nftContract = _nftContract;
    }

    function createEvent(
        string memory _title,       
        string memory _description, 
        string memory _location,    
        uint256 _startDate, 
        uint256 _maxParticipants
    ) public {
        VolunteerEvent newEvent = new VolunteerEvent(
            msg.sender, 
            _title, 
            _description, 
            _location, 
            _startDate, 
            _maxParticipants, 
            coinContract, 
            nftContract
        );
        deployedEvents.push(address(newEvent));
    }

    function getDeployedEvents() public view returns (address[] memory) {
        return deployedEvents;
    }
}