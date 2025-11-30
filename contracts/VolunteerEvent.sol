// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IVolunteerCoin {
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

interface IVolunteerNFT {
    function mintCertificate(address recipient, string memory tokenURI) external returns (uint256);
}

contract VolunteerEvent {
    address public organizer;
    string public title;
    string public description;
    string public location;
    uint256 public startDate;
    uint256 public maxParticipants;
    bool public isCompleted;

    address public coinContract;
    address public nftContract;

    struct Volunteer {
        address walletAddress;
        bool isCheckedIn;
        uint256 rating; // 1-10
        bool hasReceivedReward;
    }

    Volunteer[] public registeredVolunteers;
    mapping(address => bool) public isRegistered;
    mapping(address => uint256) public volunteerIndex;

    event RewardDistributed(address volunteer, uint256 rating, uint256 coinAmount, bool nftMinted);

    modifier onlyOrganizer() {
        require(msg.sender == organizer, "Only organizer");
        _;
    }

    constructor(
        address _organizer,
        string memory _title,       
        string memory _description, 
        string memory _location,    
        uint256 _startDate,
        uint256 _maxParticipants,
        address _coinContract,
        address _nftContract
    ) {
        organizer = _organizer;
        title = _title;
        description = _description;
        location = _location;
        startDate = _startDate;
        maxParticipants = _maxParticipants;
        coinContract = _coinContract;
        nftContract = _nftContract;
    }

    function register() external {
        require(!isCompleted && registeredVolunteers.length < maxParticipants && !isRegistered[msg.sender], "Cannot register");
        volunteerIndex[msg.sender] = registeredVolunteers.length;
        isRegistered[msg.sender] = true;
        registeredVolunteers.push(Volunteer(msg.sender, false, 0, false));
    }

    function checkIn(address _volunteer) external onlyOrganizer {
        require(isRegistered[_volunteer], "Not registered");
        registeredVolunteers[volunteerIndex[_volunteer]].isCheckedIn = true;
    }

    // Đánh giá và trả thưởng
    function rateAndReward(address _volunteer, uint256 _rating, string memory _nftURI) external onlyOrganizer {
        Volunteer storage v = registeredVolunteers[volunteerIndex[_volunteer]];
        require(v.isCheckedIn, "Must check-in first");
        require(!v.hasReceivedReward, "Already rewarded");
        require(_rating > 0 && _rating <= 10, "Rating 1-10");

        v.rating = _rating;
        v.hasReceivedReward = true;

        uint256 rewardAmount = 0;
        bool mintNFT = false;

        // Logic thưởng
        if (_rating >= 9) {
            rewardAmount = 100 * 10**18; // 100 VLC
            mintNFT = true;
            IVolunteerNFT(nftContract).mintCertificate(_volunteer, _nftURI);
        } else if (_rating >= 6) {
            rewardAmount = 50 * 10**18; // 50 VLC
        } else {
            rewardAmount = 10 * 10**18; // 10 VLC
        }

        if (rewardAmount > 0) {
            require(IVolunteerCoin(coinContract).balanceOf(address(this)) >= rewardAmount, "Not enough reward funds");
            IVolunteerCoin(coinContract).transfer(_volunteer, rewardAmount);
        }

        emit RewardDistributed(_volunteer, _rating, rewardAmount, mintNFT);
    }

    function getDetails() external view returns (address, string memory, string memory, string memory, uint256, uint256, uint256, bool) {
        return (organizer, title, description, location, startDate, maxParticipants, registeredVolunteers.length, isCompleted);
    }
    
    function getRegisteredVolunteers() external view returns (Volunteer[] memory) {
        return registeredVolunteers;
    }
}