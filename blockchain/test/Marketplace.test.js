const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AI Training Marketplace", function () {
    let rewardToken, marketplace;
    let owner, developer, worker1, worker2;

    beforeEach(async function () {
        [owner, developer, worker1, worker2] = await ethers.getSigners();

        // Deploy RewardToken
        const RewardToken = await ethers.getContractFactory("RewardToken");
        rewardToken = await RewardToken.deploy();
        await rewardToken.waitForDeployment();

        // Deploy Marketplace
        const Marketplace = await ethers.getContractFactory("TrainingMarketplace");
        marketplace = await Marketplace.deploy(await rewardToken.getAddress());
        await marketplace.waitForDeployment();

        // Transfer tokens to developer for testing
        await rewardToken.transfer(developer.address, ethers.parseEther("10000"));
    });

    describe("RewardToken", function () {
        it("should have correct name and symbol", async function () {
            expect(await rewardToken.name()).to.equal("AI Training Reward");
            expect(await rewardToken.symbol()).to.equal("AITR");
        });

        it("should mint initial supply to deployer", async function () {
            const balance = await rewardToken.balanceOf(owner.address);
            expect(balance).to.be.gt(0);
        });

        it("should prevent non-owner from minting", async function () {
            await expect(
                rewardToken.connect(developer).mint(developer.address, ethers.parseEther("100"))
            ).to.be.reverted;
        });
    });

    describe("Node Registration", function () {
        it("should register a GPU node", async function () {
            await expect(
                marketplace.connect(worker1).registerNode('{"gpu":"RTX 4090","vram":"24GB"}')
            ).to.emit(marketplace, "NodeRegistered");

            const node = await marketplace.nodes(worker1.address);
            expect(node.reputation).to.equal(50);
        });

        it("should prevent duplicate registration", async function () {
            await marketplace.connect(worker1).registerNode('{"gpu":"RTX 4090"}');
            await expect(
                marketplace.connect(worker1).registerNode('{"gpu":"RTX 4090"}')
            ).to.be.revertedWith("Already registered");
        });
    });

    describe("Training Jobs", function () {
        const budget = ethers.parseEther("1000");

        beforeEach(async function () {
            // Developer approves marketplace to spend tokens
            await rewardToken.connect(developer).approve(
                await marketplace.getAddress(),
                budget
            );
        });

        it("should create a training job and lock tokens", async function () {
            await expect(
                marketplace.connect(developer).createTrainingJob(
                    "QmModelCID123",
                    "QmConfigCID456",
                    budget,
                    2,  // minNodes
                    5   // maxRounds
                )
            ).to.emit(marketplace, "TrainingJobCreated");

            const job = await marketplace.jobs(1);
            expect(job.developer).to.equal(developer.address);
            expect(job.budget).to.equal(budget);

            // Tokens should be in the contract
            const contractBalance = await rewardToken.balanceOf(
                await marketplace.getAddress()
            );
            expect(contractBalance).to.equal(budget);
        });
    });

    describe("Full Training Lifecycle", function () {
        const budget = ethers.parseEther("1000");

        beforeEach(async function () {
            // Setup: approve, create job, register nodes
            await rewardToken.connect(developer).approve(
                await marketplace.getAddress(),
                budget
            );
            await marketplace.connect(developer).createTrainingJob(
                "QmModel", "QmConfig", budget, 2, 5
            );
            await marketplace.connect(worker1).registerNode('{"gpu":"RTX 4090"}');
            await marketplace.connect(worker2).registerNode('{"gpu":"A100"}');

            // Owner starts the job
            await marketplace.startTrainingJob(1);
        });

        it("should accept contributions and distribute rewards", async function () {
            // Workers submit contributions
            await marketplace.connect(worker1).submitContribution(1, "QmUpdate1", 60);
            await marketplace.connect(worker2).submitContribution(1, "QmUpdate2", 40);

            // Verify contributions
            await marketplace.verifyContribution(1);
            await marketplace.verifyContribution(2);

            // Distribute rewards
            const w1BalBefore = await rewardToken.balanceOf(worker1.address);
            await marketplace.distributeRewards(1, "QmFinalModel");
            const w1BalAfter = await rewardToken.balanceOf(worker1.address);

            // Worker1 should get 60% of budget
            expect(w1BalAfter - w1BalBefore).to.equal(ethers.parseEther("600"));

            // Job should be completed
            const job = await marketplace.jobs(1);
            expect(job.status).to.equal(2); // Completed
        });
    });
});
