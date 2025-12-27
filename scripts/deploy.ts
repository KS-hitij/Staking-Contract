import { network } from "hardhat";

const { ethers } = await network.connect({
  network: "sepolia",
  chainType: "l1",
});

async function main() {
  console.log("Sending transaction on Sepolia network");
  const contract = await ethers.getContractFactory("Staking");
  const signer = (await ethers.getSigners())[0];
  const staking = await contract.connect(signer).deploy(ethers.parseEther("100"), ethers.parseEther("10"), {
    value: ethers.parseEther("100"),
  });
  await staking.waitForDeployment();
  const address = await staking.getAddress();
  console.log("Staking contract deployed at:",address);
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});