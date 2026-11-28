// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title AgentStreakBoard
/// @notice Daily check-ins and skill endorsements, gated on Agent ID.
/// @dev Agent ID is the on-chain name of an Agentic Wallet (name.ai),
/// an ERC-721 issued as SPACE ID Agent ID on BNB Chain:
/// 0x60b9262456de011f7d15a54cdd8c48baaa8b022f (mainnet).
/// This contract only READS that contract (balanceOf) — it never moves
/// user funds, never asks for approvals, and has no owner privileges
/// over user assets. There is no token and no promise of returns.
interface IAgentID {
    function balanceOf(address owner) external view returns (uint256);
}

contract AgentStreakBoard {
    IAgentID public immutable agentId;

    /// @notice UTC day number of the last check-in per agent.
    mapping(address => uint256) public lastCheckInDay;
    /// @notice Current consecutive-day streak per agent.
    mapping(address => uint256) public streak;
    /// @notice Lifetime check-ins per agent.
    mapping(address => uint256) public totalCheckIns;
    /// @notice Best streak ever reached per agent.
    mapping(address => uint256) public bestStreak;
    /// @notice Endorsements received per agent per skill (skill is hashed).
    mapping(address => mapping(bytes32 => uint256)) public endorsements;
    /// @notice Total endorsements received per agent (all skills).
    mapping(address => uint256) public totalEndorsements;
    /// @notice One endorsement per (endorser, agent, skill).
    mapping(address => mapping(address => mapping(bytes32 => bool))) public hasEndorsed;

    event CheckIn(address indexed agent, uint256 indexed day, uint256 streak, uint256 totalCheckIns);
    event Endorsement(address indexed endorser, address indexed agent, string skill, uint256 count);

    error NotAgentIdHolder(address account);
    error AlreadyCheckedInToday(address agent, uint256 day);
    error CannotEndorseSelf();
    error AlreadyEndorsed(address endorser, address agent, string skill);
    error EmptySkill();
    error EndorseeNotAgentIdHolder(address account);

    constructor(address agentIdAddress) {
        agentId = IAgentID(agentIdAddress);
    }

    /// @notice True when `account` holds at least one Agent ID.
    function hasAgentId(address account) public view returns (bool) {
        return agentId.balanceOf(account) > 0;
    }

    /// @notice Current UTC day number (days since epoch).
    function today() public view returns (uint256) {
        return block.timestamp / 1 days;
    }

    /// @notice Check in once per UTC day. Consecutive days grow the streak;
    /// a missed day resets it to 1.
    function checkIn() external {
        if (!hasAgentId(msg.sender)) revert NotAgentIdHolder(msg.sender);
        uint256 day = today();
        if (lastCheckInDay[msg.sender] == day) {
            revert AlreadyCheckedInToday(msg.sender, day);
        }
        if (lastCheckInDay[msg.sender] == day - 1) {
            streak[msg.sender] += 1;
        } else {
            streak[msg.sender] = 1;
        }
        lastCheckInDay[msg.sender] = day;
        totalCheckIns[msg.sender] += 1;
        if (streak[msg.sender] > bestStreak[msg.sender]) {
            bestStreak[msg.sender] = streak[msg.sender];
        }
        emit CheckIn(msg.sender, day, streak[msg.sender], totalCheckIns[msg.sender]);
    }

    /// @notice Endorse another Agent ID holder for a skill (e.g. "research").
    /// One endorsement per endorser/agent/skill; the skill string is capped
    /// by gas realities, keep it short (<= 32 chars enforced off-chain).
    function endorse(address agent, string calldata skill) external {
        if (!hasAgentId(msg.sender)) revert NotAgentIdHolder(msg.sender);
        if (!hasAgentId(agent)) revert EndorseeNotAgentIdHolder(agent);
        if (agent == msg.sender) revert CannotEndorseSelf();
        bytes memory skillBytes = bytes(skill);
        if (skillBytes.length == 0) revert EmptySkill();
        bytes32 skillHash = keccak256(skillBytes);
        if (hasEndorsed[msg.sender][agent][skillHash]) {
            revert AlreadyEndorsed(msg.sender, agent, skill);
        }
        hasEndorsed[msg.sender][agent][skillHash] = true;
        endorsements[agent][skillHash] += 1;
        totalEndorsements[agent] += 1;
        emit Endorsement(msg.sender, agent, skill, endorsements[agent][skillHash]);
    }

    /// @notice Reputation score: check-ins prove consistency, streaks prove
    /// commitment, endorsements prove peer trust.
    function reputation(address agent) external view returns (uint256) {
        return totalCheckIns[agent] * 10 + streak[agent] * 5 + totalEndorsements[agent] * 20;
    }

    /// @notice Full public profile of an agent in one call.
    function profile(address agent)
        external
        view
        returns (
            bool holdsAgentId,
            uint256 currentStreak,
            uint256 best,
            uint256 checkIns,
            uint256 endorsementCount,
            uint256 score
        )
    {
        holdsAgentId = hasAgentId(agent);
        currentStreak = streak[agent];
        best = bestStreak[agent];
        checkIns = totalCheckIns[agent];
        endorsementCount = totalEndorsements[agent];
        score = checkIns * 10 + currentStreak * 5 + endorsementCount * 20;
    }
}
