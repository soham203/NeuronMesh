/**
 * Blockchain Service
 * Interacts with deployed smart contracts via ethers.js.
 */
const { ethers } = require("ethers");

// ABIs (simplified for the functions we call)
const REWARD_TOKEN_ABI = [
    "function balanceOf(address) view returns (uint256)",
    "function transfer(address to, uint256 amount) returns (bool)",
    "function approve(address spender, uint256 amount) returns (bool)",
    "function allowance(address owner, address spender) view returns (uint256)",
];

const MARKETPLACE_ABI = [
    "function nextJobId() view returns (uint256)",
    "function jobs(uint256) view returns (uint256 id, address developer, string modelCID, string configCID, uint256 budget, uint256 minNodes, uint256 maxRounds, uint8 status, string resultCID, uint256 createdAt)",
    "function nodes(address) view returns (address owner, string gpuSpecs, uint256 reputation, uint8 status, uint256 registeredAt)",
    "function getRegisteredNodesCount() view returns (uint256)",
    "function getJobContributionIds(uint256) view returns (uint256[])",
    "function startTrainingJob(uint256 jobId)",
    "function verifyContribution(uint256 contributionId)",
    "function distributeRewards(uint256 jobId, string resultCID)",
];

let provider, signer, rewardToken, marketplace;

/**
 * Initialize blockchain connection
 */
function initBlockchain() {
    const rpcUrl = process.env.RPC_URL || "http://127.0.0.1:8545";
    provider = new ethers.JsonRpcProvider(rpcUrl);

    if (process.env.DEPLOYER_PRIVATE_KEY) {
        signer = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY, provider);
    }

    if (process.env.REWARD_TOKEN_ADDRESS) {
        rewardToken = new ethers.Contract(
            process.env.REWARD_TOKEN_ADDRESS,
            REWARD_TOKEN_ABI,
            signer || provider
        );
    }

    if (process.env.MARKETPLACE_ADDRESS) {
        marketplace = new ethers.Contract(
            process.env.MARKETPLACE_ADDRESS,
            MARKETPLACE_ABI,
            signer || provider
        );
    }

    return { provider, signer, rewardToken, marketplace };
}

/**
 * Get token balance for an address
 */
async function getTokenBalance(address) {
    if (!rewardToken) initBlockchain();
    const balance = await rewardToken.balanceOf(address);
    return ethers.formatEther(balance);
}

/**
 * Start a training job on-chain
 */
async function startJobOnChain(jobId) {
    if (!marketplace) initBlockchain();
    const tx = await marketplace.startTrainingJob(jobId);
    return tx.wait();
}

/**
 * Distribute rewards on-chain
 */
async function distributeRewardsOnChain(jobId, resultCID) {
    if (!marketplace) initBlockchain();
    const tx = await marketplace.distributeRewards(jobId, resultCID);
    return tx.wait();
}

module.exports = {
    initBlockchain,
    getTokenBalance,
    startJobOnChain,
    distributeRewardsOnChain,
};
