// SPDX-License-Identifier: MIT
pragma solidity ^0.8;
import {Ownable}from "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract Staking is Ownable, ReentrancyGuard{
    struct staker{
        uint amountStaked;
        uint reward;
        uint lastUpdated;
    }
    uint256 public rewardPool;
    uint256 constant public rewardPerSecond = 1000000000000;
    mapping(address => staker) private stakes;
    mapping(address => bool) public hasStaked;
    uint private totalStakedAmount;
    uint256 immutable public maxReward;

    event Staked(address indexed staker, uint amount);
    event Unstaked(address indexed staker, uint amount, uint reward);

    error NotStaked();
    error NoEthSent();
    error RewardPoolEmpty();
    error MaxRewardZero();
    error MaxRewardExceedsPool();

    constructor(uint _rewardPool, uint256 _maxReward) payable Ownable(msg.sender){
        require(_rewardPool == msg.value,"Eth sent as reward pool is not equal to the amount mentioned");
        if(_rewardPool == 0){
            revert RewardPoolEmpty();
        }
        if(_maxReward == 0){
            revert MaxRewardZero();
        }
        if(_maxReward > _rewardPool){
            revert MaxRewardExceedsPool();
        }
        rewardPool = _rewardPool;
        maxReward = _maxReward;
    }

    function calculateReward(address person) internal view returns(uint){
        uint time =  block.timestamp - stakes[person].lastUpdated;
        uint calculatedReward = stakes[person].reward + (rewardPerSecond * time * (stakes[person].amountStaked/totalStakedAmount));
        if(calculatedReward <= maxReward){
            if(calculatedReward>rewardPool){
                calculatedReward = rewardPool;
            }
            return calculatedReward;
        }
        if(maxReward>rewardPool){
            return rewardPool;
        }
        return maxReward;
    }

    function stake() payable public nonReentrant(){
        if(rewardPool==0){
            revert RewardPoolEmpty();
        }
        if(msg.value<=0){
            revert NoEthSent();
        }
        if(hasStaked[msg.sender] == false){
            hasStaked[msg.sender] = true;
            totalStakedAmount += msg.value;
            stakes[msg.sender].amountStaked = msg.value;
            stakes[msg.sender].lastUpdated = block.timestamp;
            emit Staked(msg.sender, msg.value);
            return;
        }
        stakes[msg.sender].reward = calculateReward(msg.sender);
        totalStakedAmount += msg.value;
        stakes[msg.sender].amountStaked+= msg.value;
        stakes[msg.sender].lastUpdated = block.timestamp;
        emit Staked(msg.sender, msg.value);
    }
    
    function unstake() public nonReentrant(){
        if(hasStaked[msg.sender] == false){
            revert NotStaked();
        }
        uint reward = calculateReward(msg.sender);
        uint256 principle = stakes[msg.sender].amountStaked;
        rewardPool -= reward;
        totalStakedAmount -= principle;
        hasStaked[msg.sender] = false;
        (bool success,) = payable(msg.sender).call{value: reward+principle}("");
        require(success,"Transaction Unsuccessfull");
        stakes[msg.sender].reward = 0;
        stakes[msg.sender].amountStaked = 0;
        stakes[msg.sender].lastUpdated = 0;
        require(stakes[msg.sender].amountStaked == 0,"States could not be set to zero");
        emit Unstaked(msg.sender, principle, reward);
    }

    function getStakeDetails(address person) public view returns(uint,uint,uint){
        if(hasStaked[person] == false){
            revert NotStaked();
        }
        uint updatedReward = calculateReward(person);
        return(stakes[person].amountStaked, updatedReward, stakes[person].lastUpdated);
    }
}