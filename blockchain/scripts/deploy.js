const hre = require("hardhat");

async function main() {
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with account:", deployer.address);

    // 1. Deploy RewardToken
    const RewardToken = await hre.ethers.getContractFactory("RewardToken");
    const rewardToken = await RewardToken.deploy();
    await rewardToken.waitForDeployment();
    const tokenAddress = await rewardToken.getAddress();
    console.log("RewardToken deployed to:", tokenAddress);

    // 2. Deploy TrainingMarketplace
    const Marketplace = await hre.ethers.getContractFactory("TrainingMarketplace");
    const marketplace = await Marketplace.deploy(tokenAddress);
    await marketplace.waitForDeployment();
    const marketplaceAddress = await marketplace.getAddress();
    console.log("TrainingMarketplace deployed to:", marketplaceAddress);

    // 3. Output addresses for .env
    console.log("\n--- Add to .env ---");
    console.log(`REWARD_TOKEN_ADDRESS=${tokenAddress}`);
    console.log(`MARKETPLACE_ADDRESS=${marketplaceAddress}`);
    console.log(`NEXT_PUBLIC_REWARD_TOKEN_ADDRESS=${tokenAddress}`);
    console.log(`NEXT_PUBLIC_MARKETPLACE_ADDRESS=${marketplaceAddress}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
