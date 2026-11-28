const fs = require("fs");
const path = require("path");
const solc = require("solc");

function compileAll() {
  const sources = {};
  for (const f of ["AgentStreakBoard.sol", "MockAgentID.sol"]) {
    sources[f] = { content: fs.readFileSync(path.join(__dirname, "..", "contracts", f), "utf8") };
  }
  const input = {
    language: "Solidity",
    sources,
    settings: { optimizer: { enabled: true, runs: 200 }, outputSelection: { "*": { "*": ["abi", "evm.bytecode"] } } },
  };
  const out = JSON.parse(solc.compile(JSON.stringify(input)));
  const errors = (out.errors || []).filter((e) => e.severity === "error");
  if (errors.length) {
    for (const e of errors) console.error(e.formattedMessage);
    throw new Error("compilation failed");
  }
  const contracts = {};
  for (const [file, cs] of Object.entries(out.contracts)) {
    for (const [name, c] of Object.entries(cs)) {
      contracts[name] = { abi: c.abi, bytecode: "0x" + c.evm.bytecode.object };
    }
  }
  return contracts;
}

module.exports = { compileAll };
