/* Agent Streak Board — frontend.
 * Reads/writes the AgentStreakBoard contract on BNB Chain testnet (97).
 * Fill in BOARD_ADDRESS + MOCK_AGENT_ID after deploying (see DEPLOY.md).
 * No backend, no tracking, no credentials stored.
 */
"use strict";

const BOARD_ADDRESS = ""; // <-- AgentStreakBoard on BNB Chain testnet, e.g. "0x..."
const AGENT_ID_MAINNET = "0x60b9262456de011f7d15a54cdd8c48baaa8b022f";
const TESTNET_CHAIN_ID = 97;
const TESTNET_RPC = "https://data-seed-prebsc-1-s1.binance.org:8545";

const BOARD_ABI = [
  "function hasAgentId(address) view returns (bool)",
  "function today() view returns (uint256)",
  "function checkIn()",
  "function endorse(address,string)",
  "function streak(address) view returns (uint256)",
  "function bestStreak(address) view returns (uint256)",
  "function totalCheckIns(address) view returns (uint256)",
  "function totalEndorsements(address) view returns (uint256)",
  "function lastCheckInDay(address) view returns (uint256)",
  "function reputation(address) view returns (uint256)",
  "function profile(address) view returns (bool,uint256,uint256,uint256,uint256,uint256)",
  "event CheckIn(address indexed agent, uint256 indexed day, uint256 streak, uint256 totalCheckIns)",
  "event Endorsement(address indexed endorser, address indexed agent, string skill, uint256 count)",
];
const AGENT_ID_ABI = ["function balanceOf(address) view returns (uint256)"];

const $ = (id) => document.getElementById(id);
let provider = null, signer = null, board = null, account = null;

function log(msg) {
  const el = $("log");
  el.textContent = (el.textContent === "Connect a wallet to load recent check-ins." ? "" : el.textContent + "\n") + msg;
}
function short(addr) { return addr ? addr.slice(0, 6) + "…" + addr.slice(-4) : ""; }
function isAddress(v) { return /^0x[0-9a-fA-F]{40}$/.test(v || ""); }

async function refreshProfile() {
  if (!board || !account) return;
  const p = await board.profile(account);
  $("stStreak").textContent = p[1].toString();
  $("stBest").textContent = p[2].toString();
  $("stCheckins").textContent = p[3].toString();
  $("stEndorse").textContent = p[4].toString();
  $("stRep").textContent = p[5].toString();
  $("stLast").textContent = p[1].toString() === "0" && p[3].toString() === "0" ? "never" : (await board.lastCheckInDay(account)).toString();
  const holds = p[0];
  $("agentIdLine").innerHTML = holds
    ? 'Agent ID status: <span class="ok">holds an Agent ID — you can check in and endorse</span>'
    : 'Agent ID status: <span class="warn">no Agent ID on this wallet — claim one in the Binance App (Wallet &gt; banner &gt; Agent ID), or mint a mock one on testnet</span>';
  $("checkinBtn").disabled = !holds;
  $("endorseBtn").disabled = !holds;
}

async function loadRecent() {
  if (!board) return;
  try {
    const now = await provider.getBlockNumber();
    const from = Math.max(0, now - 5000);
    const events = await board.queryFilter(board.filters.CheckIn, from, now);
    const lines = events.slice(-10).reverse().map((e) =>
      `check-in ${short(e.args.agent)} — day ${e.args.day} — streak ${e.args.streak}`);
    $("log").textContent = lines.length ? lines.join("\n") : "No check-ins in the last 5,000 blocks yet — be the first.";
  } catch (e) { log("Could not load recent events: " + (e.shortMessage || e.message)); }
}

$("connectBtn").addEventListener("click", async () => {
  try {
    if (!window.ethereum) { alert("No wallet found. Open this page in a wallet browser (e.g. Binance Wallet)."); return; }
    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const net = await provider.getNetwork();
    if (Number(net.chainId) !== TESTNET_CHAIN_ID) {
      try {
        await provider.send("wallet_switchEthereumChain", [{ chainId: "0x61" }]);
      } catch (e) {
        await provider.send("wallet_addEthereumChain", [{
          chainId: "0x61", chainName: "BNB Chain Testnet",
          nativeCurrency: { name: "tBNB", symbol: "tBNB", decimals: 18 },
          rpcUrls: [TESTNET_RPC], blockExplorerUrls: ["https://testnet.bscscan.com"],
        }]);
      }
    }
    signer = await provider.getSigner();
    account = await signer.getAddress();
    $("walletLine").textContent = "Connected: " + account;
    $("lookupBtn").disabled = false;
    if (!BOARD_ADDRESS) {
      $("contractLine").textContent = "Board contract: not deployed yet — see DEPLOY.md for the testnet deploy steps.";
      $("agentIdLine").innerHTML = 'Agent ID status: <span class="warn">board not deployed yet</span>';
      // Still show mainnet Agent ID ownership for this wallet (read-only).
      const mainnet = new ethers.JsonRpcProvider("https://bsc-dataseed.binance.org");
      const id = new ethers.Contract(AGENT_ID_MAINNET, AGENT_ID_ABI, mainnet);
      const bal = await id.balanceOf(account);
      log(`Mainnet Agent ID balance for ${short(account)}: ${bal.toString()} (0 = no Agent ID yet)`);
      return;
    }
    board = new ethers.Contract(BOARD_ADDRESS, BOARD_ABI, signer);
    $("contractLine").textContent = "Board contract: " + BOARD_ADDRESS;
    await refreshProfile();
    await loadRecent();
    log("Connected as " + short(account));
  } catch (e) { alert("Connection failed: " + (e.shortMessage || e.message)); }
});

$("checkinBtn").addEventListener("click", async () => {
  try {
    $("checkinBtn").disabled = true;
    const tx = await board.checkIn();
    log("Check-in sent: " + tx.hash);
    await tx.wait();
    log("Check-in confirmed.");
    await refreshProfile();
  } catch (e) { alert("Check-in failed: " + (e.shortMessage || e.message)); }
  finally { $("checkinBtn").disabled = false; }
});

$("endorseBtn").addEventListener("click", async () => {
  const addr = $("endorseAddr").value.trim();
  const skill = $("endorseSkill").value.trim().toLowerCase();
  if (!isAddress(addr)) { alert("Enter a valid wallet address (0x…)."); return; }
  if (!skill) { alert("Enter a skill word."); return; }
  try {
    $("endorseBtn").disabled = true;
    const tx = await board.endorse(addr, skill);
    log(`Endorsement sent: ${short(addr)} — ${skill} — ${tx.hash}`);
    await tx.wait();
    log("Endorsement confirmed.");
    await refreshProfile();
  } catch (e) { alert("Endorse failed: " + (e.shortMessage || e.message)); }
  finally { $("endorseBtn").disabled = false; }
});

$("lookupBtn").addEventListener("click", async () => {
  const addr = $("lookupAddr").value.trim();
  if (!isAddress(addr) || !board) { alert("Enter a valid wallet address and connect first."); return; }
  const p = await board.profile(addr);
  $("lookupOut").textContent =
    `${addr}\nAgent ID: ${p[0] ? "yes" : "no"}\nstreak: ${p[1]} (best ${p[2]})\ncheck-ins: ${p[3]}\nendorsements: ${p[4]}\nreputation: ${p[5]}`;
});
