import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("Deploy",function(){
    let staking: any;
    let account1,account2; 
    beforeEach(async function () {
        [account1,account2]=await ethers.getSigners();
    });
    it("Should Deploy Contract Successfully",async function(){
        staking = await ethers.deployContract("Staking",[ethers.parseEther("100"),ethers.parseEther("10")],{value:ethers.parseEther("100")});
        await staking.waitForDeployment();
        expect(await staking.rewardPool()).to.equal(ethers.parseEther("100"));
        expect(await staking.maxReward()).to.equal(ethers.parseEther("10"));
    })
    it("Should Fail If Reward Pool is less than mentioned",async function(){
        await expect(ethers.deployContract("Staking",[ethers.parseEther("100"),ethers.parseEther("10")],{value:ethers.parseEther("50")})).to.be.revertedWith("Eth sent as reward pool is not equal to the amount mentioned");
    });
    it("Should Fail If Reward Pool is More than mentioned",async function(){
        await expect(ethers.deployContract("Staking",[ethers.parseEther("100"),ethers.parseEther("10")],{value:ethers.parseEther("150")})).to.be.revertedWith("Eth sent as reward pool is not equal to the amount mentioned");
    });
    it("Should Fail If Reward Pool is Zero",async function(){
        await expect(ethers.deployContract("Staking",[ethers.parseEther("0"),ethers.parseEther("10")],{value:ethers.parseEther("0")})).to.be.revertedWithCustomError(staking,"RewardPoolEmpty");
    });
    it("Should Fail If Max Reward is Zero",async function(){
        await expect(ethers.deployContract("Staking",[ethers.parseEther("100"),ethers.parseEther("0")],{value:ethers.parseEther("100")})).to.be.revertedWithCustomError(staking,"MaxRewardZero");
    });
    it("Should Fail If Max Reward is More than Reward Pool",async function(){
        await expect(ethers.deployContract("Staking",[ethers.parseEther("100"),ethers.parseEther("150")],{value:ethers.parseEther("100")})).to.be.revertedWithCustomError(staking,"MaxRewardExceedsPool");
    });
})