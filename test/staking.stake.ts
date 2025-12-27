import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("Stake",function(){
    let staking: any;
    let account1: any,account2: any; 
    beforeEach(async function () {
        [account1,account2]=await ethers.getSigners();
        staking = await ethers.deployContract("Staking",[ethers.parseEther("100"),ethers.parseEther("10")],{value:ethers.parseEther("100")});
        await staking.waitForDeployment();
    });
    it("Should Stake Successfully",async function(){
        await staking.connect(account1).stake({value:ethers.parseEther("10")});
        const stakeDetails=await staking.getStakeDetails(account1.address);
        expect(stakeDetails[0]).to.equal(ethers.parseEther("10"));
        expect(stakeDetails[1]).to.equal(0);
        expect(stakeDetails[2]).to.be.greaterThan(0);
    });
    it("Should Fail if No Eth Sent",async function(){
        await expect(staking.connect(account1).stake({value:ethers.parseEther("0")})).to.be.revertedWithCustomError(staking,"NoEthSent");
    });
    it("Should Fail if User has not Staked",async function(){
        await expect(staking.connect(account2).getStakeDetails(account2.address)).to.be.revertedWithCustomError(staking,"NotStaked");
    });
    it("Should Allow Multiple Stakes",async function(){
        await staking.connect(account1).stake({value:ethers.parseEther("10")});
        let stakeDetails=await staking.getStakeDetails(account1.address);
        expect(stakeDetails[0]).to.equal(ethers.parseEther("10"));
        await staking.connect(account1).stake({value:ethers.parseEther("5")});
        stakeDetails=await staking.getStakeDetails(account1.address);
        expect(stakeDetails[0]).to.equal(ethers.parseEther("15"));
    });
});