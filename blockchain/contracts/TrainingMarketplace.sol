// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title TrainingMarketplace
 * @notice Core marketplace contract for decentralized AI training.
 *         Manages training jobs, GPU node registration, contributions,
 *         budget escrow, and automatic reward distribution.
 */
contract TrainingMarketplace is Ownable, ReentrancyGuard {
    // ─── Types ──────────────────────────────────────────────

    enum JobStatus { Open, InProgress, Completed, Cancelled }
    enum NodeStatus { Active, Inactive }

    struct TrainingJob {
        uint256 id;
        address developer;
        string modelCID;          // IPFS CID of the initial model
        string configCID;         // IPFS CID of training config
        uint256 budget;           // Tokens locked as budget
        uint256 minNodes;         // Minimum workers needed
        uint256 maxRounds;        // Federated learning rounds
        JobStatus status;
        string resultCID;         // IPFS CID of trained model
        uint256 createdAt;
    }

    struct WorkerNode {
        address owner;
        string gpuSpecs;          // JSON string of GPU specs
        uint256 reputation;       // Reputation score (0-100)
        NodeStatus status;
        uint256 registeredAt;
    }

    struct Contribution {
        uint256 jobId;
        address worker;
        string updateCID;         // IPFS CID of model update
        uint256 computeScore;     // Compute contribution metric
        bool verified;
        uint256 submittedAt;
    }

    // ─── State ──────────────────────────────────────────────

    IERC20 public rewardToken;

    uint256 public nextJobId = 1;
    uint256 public nextContributionId = 1;

    mapping(uint256 => TrainingJob) public jobs;
    mapping(address => WorkerNode) public nodes;
    mapping(uint256 => Contribution) public contributions;

    // Job ID → list of contribution IDs
    mapping(uint256 => uint256[]) public jobContributions;

    // Track registered node addresses
    address[] public registeredNodes;

    // ─── Events ─────────────────────────────────────────────

    event NodeRegistered(address indexed owner, string gpuSpecs);
    event NodeStatusUpdated(address indexed owner, NodeStatus status);
    event TrainingJobCreated(uint256 indexed jobId, address indexed developer, uint256 budget);
    event TrainingJobStarted(uint256 indexed jobId);
    event ContributionSubmitted(uint256 indexed contributionId, uint256 indexed jobId, address indexed worker);
    event ContributionVerified(uint256 indexed contributionId);
    event RewardsDistributed(uint256 indexed jobId, uint256 totalReward);
    event TrainingJobCompleted(uint256 indexed jobId, string resultCID);

    // ─── Constructor ────────────────────────────────────────

    constructor(address _rewardToken) Ownable(msg.sender) {
        rewardToken = IERC20(_rewardToken);
    }

    // ─── Node Management ────────────────────────────────────

    /**
     * @notice Register a new GPU worker node
     * @param gpuSpecs JSON string describing GPU hardware
     */
    function registerNode(string calldata gpuSpecs) external {
        require(nodes[msg.sender].registeredAt == 0, "Already registered");

        nodes[msg.sender] = WorkerNode({
            owner: msg.sender,
            gpuSpecs: gpuSpecs,
            reputation: 50, // Start with neutral reputation
            status: NodeStatus.Active,
            registeredAt: block.timestamp
        });

        registeredNodes.push(msg.sender);
        emit NodeRegistered(msg.sender, gpuSpecs);
    }

    /**
     * @notice Update node availability status
     */
    function updateNodeStatus(NodeStatus _status) external {
        require(nodes[msg.sender].registeredAt != 0, "Not registered");
        nodes[msg.sender].status = _status;
        emit NodeStatusUpdated(msg.sender, _status);
    }

    // ─── Training Jobs ──────────────────────────────────────

    /**
     * @notice Create a new training job and lock budget tokens
     * @param modelCID IPFS CID of the model to train
     * @param configCID IPFS CID of training configuration
     * @param budget Number of tokens to lock as reward budget
     * @param minNodes Minimum number of worker nodes
     * @param maxRounds Number of federated learning rounds
     */
    function createTrainingJob(
        string calldata modelCID,
        string calldata configCID,
        uint256 budget,
        uint256 minNodes,
        uint256 maxRounds
    ) external nonReentrant {
        require(budget > 0, "Budget must be > 0");
        require(minNodes > 0, "Need at least 1 node");
        require(maxRounds > 0, "Need at least 1 round");

        // Transfer budget tokens to contract (escrow)
        require(
            rewardToken.transferFrom(msg.sender, address(this), budget),
            "Token transfer failed"
        );

        uint256 jobId = nextJobId++;

        jobs[jobId] = TrainingJob({
            id: jobId,
            developer: msg.sender,
            modelCID: modelCID,
            configCID: configCID,
            budget: budget,
            minNodes: minNodes,
            maxRounds: maxRounds,
            status: JobStatus.Open,
            resultCID: "",
            createdAt: block.timestamp
        });

        emit TrainingJobCreated(jobId, msg.sender, budget);
    }

    /**
     * @notice Mark a job as in-progress (only owner/orchestrator)
     */
    function startTrainingJob(uint256 jobId) external onlyOwner {
        require(jobs[jobId].status == JobStatus.Open, "Job not open");
        jobs[jobId].status = JobStatus.InProgress;
        emit TrainingJobStarted(jobId);
    }

    // ─── Contributions ──────────────────────────────────────

    /**
     * @notice Submit a training contribution for a job
     * @param jobId The training job ID
     * @param updateCID IPFS CID of the model update/gradients
     * @param computeScore Self-reported compute metric
     */
    function submitContribution(
        uint256 jobId,
        string calldata updateCID,
        uint256 computeScore
    ) external {
        require(jobs[jobId].status == JobStatus.InProgress, "Job not in progress");
        require(nodes[msg.sender].status == NodeStatus.Active, "Node not active");

        uint256 cId = nextContributionId++;

        contributions[cId] = Contribution({
            jobId: jobId,
            worker: msg.sender,
            updateCID: updateCID,
            computeScore: computeScore,
            verified: false,
            submittedAt: block.timestamp
        });

        jobContributions[jobId].push(cId);
        emit ContributionSubmitted(cId, jobId, msg.sender);
    }

    /**
     * @notice Verify a contribution (only owner/orchestrator)
     */
    function verifyContribution(uint256 contributionId) external onlyOwner {
        require(contributions[contributionId].submittedAt != 0, "Not found");
        contributions[contributionId].verified = true;
        emit ContributionVerified(contributionId);
    }

    // ─── Reward Distribution ────────────────────────────────

    /**
     * @notice Complete a job and distribute rewards proportionally
     * @param jobId The training job ID
     * @param resultCID IPFS CID of the final trained model
     */
    function distributeRewards(
        uint256 jobId,
        string calldata resultCID
    ) external onlyOwner nonReentrant {
        TrainingJob storage job = jobs[jobId];
        require(job.status == JobStatus.InProgress, "Job not in progress");

        uint256[] storage contribIds = jobContributions[jobId];
        require(contribIds.length > 0, "No contributions");

        // Calculate total verified compute score
        uint256 totalScore = 0;
        for (uint256 i = 0; i < contribIds.length; i++) {
            if (contributions[contribIds[i]].verified) {
                totalScore += contributions[contribIds[i]].computeScore;
            }
        }
        require(totalScore > 0, "No verified contributions");

        // Distribute proportionally
        uint256 distributed = 0;
        for (uint256 i = 0; i < contribIds.length; i++) {
            Contribution storage c = contributions[contribIds[i]];
            if (c.verified) {
                uint256 reward = (job.budget * c.computeScore) / totalScore;
                if (i == contribIds.length - 1) {
                    // Last worker gets remainder to avoid dust
                    reward = job.budget - distributed;
                }
                require(
                    rewardToken.transfer(c.worker, reward),
                    "Reward transfer failed"
                );
                distributed += reward;

                // Boost reputation
                if (nodes[c.worker].reputation < 100) {
                    nodes[c.worker].reputation += 1;
                }
            }
        }

        job.status = JobStatus.Completed;
        job.resultCID = resultCID;

        emit RewardsDistributed(jobId, distributed);
        emit TrainingJobCompleted(jobId, resultCID);
    }

    /**
     * @notice Cancel a job and refund the developer (only owner)
     */
    function cancelJob(uint256 jobId) external onlyOwner nonReentrant {
        TrainingJob storage job = jobs[jobId];
        require(
            job.status == JobStatus.Open || job.status == JobStatus.InProgress,
            "Cannot cancel"
        );

        job.status = JobStatus.Cancelled;
        require(
            rewardToken.transfer(job.developer, job.budget),
            "Refund failed"
        );
    }

    // ─── View Helpers ───────────────────────────────────────

    function getJobContributionIds(uint256 jobId) external view returns (uint256[] memory) {
        return jobContributions[jobId];
    }

    function getRegisteredNodesCount() external view returns (uint256) {
        return registeredNodes.length;
    }

    function getRegisteredNodeAt(uint256 index) external view returns (address) {
        return registeredNodes[index];
    }
}
