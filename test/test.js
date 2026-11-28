/* Tests for AgentStreakBoard (ganache in-process chain, ethers v6).
 * Happy path + negative control for every revert in the contract.
 * Run: node test/test.js
 */
const assert = require("assert");
const Ganache = require("ganache");
const { ethers } = require("ethers");
const { compileAll } = require("./compile");

const DAY = 24 * 3600;

async function expectRevert(promise, label) {
  try {
    const tx = await promise;
    if (tx && typeof tx.wait === "function") await tx.wait();
  } catch (e) {
    const msg = (e.message || "") + (e.info?.error?.message || "");
    assert.ok(/revert|NotAgentIdHolder|AlreadyCheckedIn|CannotEndorseSelf|AlreadyEndorsed|EmptySkill|EndorseeNotAgent/.test(msg), `${label}: unexpected error: ${msg.slice(0, 200)}`);
    console.log(`  ok (negatif) ${label}`);
    return;
  }
  assert.fail(`${label}: expected revert, transaction succeeded`);
}

async function main() {
  const contracts = compileAll();
  console.log("compile OK:", Object.keys(contracts).join(", "));

  const server = Ganache.server({ logging: { quiet: true } });
  await server.listen(8545);
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  const [deployer, alice, bob, carol, dave] = await Promise.all(
    [0, 1, 2, 3, 4].map((i) => provider.getSigner(i))
  );
  const [aliceAddr, bobAddr, carolAddr, daveAddr] = await Promise.all(
    [alice, bob, carol, dave].map((s) => s.getAddress())
  );

  const MockFactory = new ethers.ContractFactory(contracts.MockAgentID.abi, contracts.MockAgentID.bytecode, deployer);
  const mock = await MockFactory.deploy();
  await mock.waitForDeployment();
  const BoardFactory = new ethers.ContractFactory(contracts.AgentStreakBoard.abi, contracts.AgentStreakBoard.bytecode, deployer);
  const board = await BoardFactory.deploy(await mock.getAddress());
  await board.waitForDeployment();
  console.log("deployed mock + board");

  // --- negative: no Agent ID, no check-in ---
  await expectRevert(board.connect(dave).checkIn(), "checkIn tanpa Agent ID ditolak");
  await expectRevert(board.connect(dave).endorse(aliceAddr, "research"), "endorse tanpa Agent ID ditolak");

  // --- setup: mint mock Agent IDs for alice, bob, carol ---
  for (const s of [alice, bob, carol]) await (await mock.connect(s).mint()).wait();
  assert.equal(await board.hasAgentId(aliceAddr), true);
  assert.equal(await board.hasAgentId(daveAddr), false);
  console.log("  ok mint mock Agent ID + hasAgentId");

  // --- positive: check-in day 1 ---
  await (await board.connect(alice).checkIn()).wait();
  assert.equal(await board.streak(aliceAddr), 1n);
  assert.equal(await board.totalCheckIns(aliceAddr), 1n);
  console.log("  ok check-in hari 1: streak 1, total 1");

  // --- negative: double check-in same day ---
  await expectRevert(board.connect(alice).checkIn(), "check-in 2x sehari ditolak");

  // --- positive: next day -> streak 2 ---
  await provider.send("evm_increaseTime", [DAY]);
  await provider.send("evm_mine", []);
  await (await board.connect(alice).checkIn()).wait();
  assert.equal(await board.streak(aliceAddr), 2n);
  assert.equal(await board.bestStreak(aliceAddr), 2n);
  console.log("  ok check-in hari berurutan: streak 2");

  // --- positive: skip a day -> streak resets to 1 ---
  await provider.send("evm_increaseTime", [2 * DAY]);
  await provider.send("evm_mine", []);
  await (await board.connect(alice).checkIn()).wait();
  assert.equal(await board.streak(aliceAddr), 1n);
  assert.equal(await board.bestStreak(aliceAddr), 2n);
  assert.equal(await board.totalCheckIns(aliceAddr), 3n);
  console.log("  ok bolos sehari: streak reset 1, best tetap 2, total 3");

  // --- negative: self-endorse / empty skill / endorse non-holder ---
  await expectRevert(board.connect(alice).endorse(aliceAddr, "research"), "endorse diri sendiri ditolak");
  await expectRevert(board.connect(bob).endorse(aliceAddr, ""), "skill kosong ditolak");
  await expectRevert(board.connect(bob).endorse(daveAddr, "research"), "endorse non-holder ditolak");

  // --- positive: endorsements + reputation math ---
  await (await board.connect(bob).endorse(aliceAddr, "research")).wait();
  await (await board.connect(carol).endorse(aliceAddr, "research")).wait();
  await (await board.connect(bob).endorse(aliceAddr, "trading")).wait();
  assert.equal(await board.endorsements(aliceAddr, ethers.keccak256(ethers.toUtf8Bytes("research"))), 2n);
  assert.equal(await board.totalEndorsements(aliceAddr), 3n);
  // reputation = 3 check-ins*10 + streak 1*5 + 3 endorsements*20 = 95
  assert.equal(await board.reputation(aliceAddr), 95n);
  console.log("  ok endorse 3x (2 skill): reputation 95 = 3*10 + 1*5 + 3*20");

  // --- negative: duplicate endorsement same endorser/agent/skill ---
  await expectRevert(board.connect(bob).endorse(aliceAddr, "research"), "endorse duplikat ditolak");

  // --- positive: profile() view konsisten ---
  const p = await board.profile(aliceAddr);
  assert.equal(p[0], true);
  assert.equal(p[1], 1n); // streak
  assert.equal(p[2], 2n); // best
  assert.equal(p[3], 3n); // check-ins
  assert.equal(p[4], 3n); // endorsements
  assert.equal(p[5], 95n); // score
  console.log("  ok profile() konsisten");

  console.log("SEMUA TES LOLOS");
  await server.close();
}

main().catch((e) => {
  console.error("TES GAGAL:", e);
  process.exit(1);
});
