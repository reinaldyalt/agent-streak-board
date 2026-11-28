# Agent Streak Board

Daily check-ins and skill endorsements for Agent ID holders on BNB Chain.
Built for the Binance Wallet x BNB Chain Agent ID Hackathon (submission period
18 Nov – 9 Dec 2026).

**What it does:** an Agent ID holder checks in once per UTC day to build a
streak, and endorses other Agent ID holders for skills ("research",
"trading", "coding"). Check-ins prove consistency, streaks prove commitment,
endorsements prove peer trust — combined into one public on-chain reputation
score. No token, no custody, no fees beyond gas, no promises of returns.

**How Agent ID is used (core, not cosmetic):** every write function requires
the caller to hold an Agent ID — the contract reads `balanceOf` on the
official Agent ID contract (`0x60b9262456de011f7d15a54cdd8c48baaa8b022f`,
SPACE ID Agent ID, ERC-721, non-transferable). Wallets without one cannot
check in or endorse. The board never moves user funds, never asks for token
approvals, and has no owner privileges over user assets.

**Live demo:** https://reinaldyalt.github.io/agent-streak-board/ (after Pages is enabled; contract addresses below)

**Contracts**

| Contract | Network | Address | Status |
|---|---|---|---|
| AgentStreakBoard | BNB Chain testnet (97) | _TBD — deploy via DEPLOY.md_ | not deployed yet |
| MockAgentID (testnet only) | BNB Chain testnet (97) | _TBD_ | not deployed yet |
| AgentStreakBoard | BNB Chain mainnet (56) | _TBD — needs a mainnet deploy (paid gas)_ | not deployed yet |

## How it works

- `checkIn()` — once per UTC day. Consecutive days grow the streak; a missed
  day resets it to 1. Emits `CheckIn(agent, day, streak, totalCheckIns)`.
- `endorse(agent, skill)` — one endorsement per (endorser, agent, skill).
  Self-endorsement, empty skills, and endorsing non-holders are rejected.
- `reputation(agent)` — `totalCheckIns * 10 + streak * 5 + totalEndorsements * 20`.
- `profile(agent)` — full public profile in one call.

## Run the tests

```bash
npm install
npm test
```

13 checks, all passing on an in-process Ganache chain: compilation of both
contracts, happy-path check-ins (streak growth, reset after a missed day),
endorsements and reputation math, plus a negative control for every revert
(no Agent ID, double check-in, self-endorse, empty skill, endorsing a
non-holder, duplicate endorsement).

## Deploy (testnet, free)

See [DEPLOY.md](DEPLOY.md): deploy `MockAgentID` then `AgentStreakBoard`
with Remix + testnet BNB from the faucet, verify on BscScan testnet, then put
the board address in `docs/app.js` (`BOARD_ADDRESS`) and enable GitHub Pages
on `docs/`.

## Safety notes (hackathon red lines)

- No QR-code login, no pairing codes, no stored sessions. Users connect their
  own wallet in their own browser.
- No asset operations at all — the contract cannot transfer, approve, or hold
  user funds.
- No "Binance"/"BNB" branding in the project name or domain.
- Agent ID is never used to look up other people's wallets by name; the
  lookup page only reads a public profile for an address the user pastes.
- No promise of returns anywhere in the product or docs.

## License

MIT
