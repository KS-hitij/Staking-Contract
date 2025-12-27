import { expect } from "chai";
import e from "express";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("Unstake", function () {
    let staking: any;
    let account1: any, account2: any;
    beforeEach(async function () {
        [account1, account2] = await ethers.getSigners();
        staking = await ethers.deployContract("Staking", [ethers.parseEther("100"), ethers.parseEther("10")], { value: ethers.parseEther("100") });
        await staking.waitForDeployment();
        await staking.connect(account1).stake({ value: ethers.parseEther("10") });
    });
    it("Should Unstake Successfully", async function () {
        await ethers.provider.send("evm_increaseTime", [5]);
        await ethers.provider.send("evm_mine", []);
        await expect(() => staking.connect(account1).unstake()).to.changeEtherBalances(
            ethers,
            [account1, staking],
            [ethers.parseEther("10.000006"), ethers.parseEther("-10.000006")]
        );
    });
    it("Should Fail Unstake if No Stake", async function () {
        await expect(staking.connect(account2).unstake()).to.be.revertedWithCustomError(staking, "NotStaked");
    });
});