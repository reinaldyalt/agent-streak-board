# Deploy — BNB Chain testnet (free, no mainnet)

No private keys are stored in this repo. Deploy from the browser with Remix.

## 1. Get testnet BNB

- Open https://testnet.bnbchain.org/faucet-smart and request testnet BNB
  for the wallet you will deploy from (a few testnet BNB is plenty).

## 2. Deploy MockAgentID (testnet only)

1. Open https://remix.ethereum.org, create `MockAgentID.sol`, paste
   `contracts/MockAgentID.sol`.
2. Compile with Solidity 0.8.20+.
3. Environment: "Injected Provider" (your wallet), network: BNB Chain
   Testnet (chain ID 97).
4. Deploy. Copy the address — this is the mock Agent ID contract.
5. Optional: verify on https://testnet.bscscan.com (flatten or standard
   JSON input; license MIT).

## 3. Deploy AgentStreakBoard

1. In Remix, create `AgentStreakBoard.sol`, paste
   `contracts/AgentStreakBoard.sol`.
2. Compile, same environment/network.
3. Deploy with constructor argument = MockAgentID address from step 2.
4. Copy the board address, verify it on BscScan testnet.
5. Mint a mock Agent ID for your wallet: call `mint()` on MockAgentID.

## 4. Point the frontend at it

1. In `docs/app.js`, set `BOARD_ADDRESS` to the board address.
2. Commit + push, then enable GitHub Pages: repo Settings → Pages →
   Source "Deploy from a branch", branch `main`, folder `/docs`.
3. Demo URL: https://reinaldyalt.github.io/agent-streak-board/
4. Smoke test: connect wallet → check in → endorse another mock-ID holder
   → look up both profiles.

## 5. Mainnet (only if the project is submitted for real)

The hackathon rules require contracts deployed on BNB Chain mainnet with
source verified on BscScan, and the Innovation Award additionally requires
at least 30 distinct Agent ID addresses interacting during the submission
period. Mainnet deploy costs real BNB gas and is NOT covered by the Rp0
rule used for this build — do not deploy to mainnet without an explicit
decision. If it is approved:

1. Deploy `AgentStreakBoard` with constructor argument
   `0x60b9262456de011f7d15a54cdd8c48baaa8b022f` (official Agent ID).
2. Verify source on https://bscscan.com.
3. Update README + SUBMIT.md with the mainnet address.
4. Promote the demo to Agent ID holders (X, communities) — 30 distinct
   Agent ID wallets must interact before 9 Dec 2026 08:00 UTC.
