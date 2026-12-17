import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";

const mockAbec = http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const rpc = JSON.parse(body);
    res.setHeader("Content-Type", "application/json");
    if (rpc.method === "getinfo") {
      res.end(JSON.stringify({ id: rpc.id, error: null, result: { blocks: 584806, testnet: false, netid: 0 } }));
    } else if (rpc.method === "getblockhash") {
      res.end(JSON.stringify({ id: rpc.id, error: null, result: "00000000abcdef123456" }));
    } else {
      res.end(JSON.stringify({ id: rpc.id, error: { code: -32601, message: "unknown" }, result: null }));
    }
  });
});

const mockQday = http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const rpc = JSON.parse(body);
    res.setHeader("Content-Type", "application/json");
    if (rpc.method === "eth_blockNumber") {
      res.end(JSON.stringify({ jsonrpc: "2.0", id: rpc.id, result: "0x100" }));
    } else if (rpc.method === "eth_getBalance") {
      res.end(JSON.stringify({ jsonrpc: "2.0", id: rpc.id, result: "0xde0b6b3a7640000" }));
    } else {
      res.end(JSON.stringify({ jsonrpc: "2.0", id: rpc.id, error: { code: -32601, message: "unknown" } }));
    }
  });
});

await new Promise((r) => mockAbec.listen(0, "127.0.0.1", r));
await new Promise((r) => mockQday.listen(0, "127.0.0.1", r));

const abecPort = mockAbec.address().port;
const qdayPort = mockQday.address().port;

const child = spawn("node", ["index.mjs"], {
  env: {
    ...process.env,
    ABELIAN_RPC_URL: `http://127.0.0.1:${abecPort}`,
    ABELIAN_RPC_USER: "u",
    ABELIAN_RPC_PASS: "p",
    QDAY_RPC_URL: `http://127.0.0.1:${qdayPort}`,
  },
  stdio: ["pipe", "pipe", "pipe"],
});

const responses = [];
let buf = "";
child.stdout.on("data", (chunk) => {
  buf += chunk.toString();
  const lines = buf.split("\n");
  buf = lines.pop();
  for (const line of lines) {
    if (line.trim()) responses.push(JSON.parse(line));
  }
});

const send = (obj) => child.stdin.write(JSON.stringify(obj) + "\n");
const waitCount = (n) =>
  new Promise((resolve, reject) => {
    const start = Date.now();
    const iv = setInterval(() => {
      if (responses.length >= n) {
        clearInterval(iv);
        resolve();
      } else if (Date.now() - start > 5000) {
        clearInterval(iv);
        reject(new Error(`Timeout waiting for ${n} responses, got ${responses.length}`));
      }
    }, 20);
  });

send({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
send({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "abelian_get_chain_info", arguments: {} } });
send({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "qday_get_block_number", arguments: {} } });
send({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "qday_get_balance", arguments: { address: "0x0000000000000000000000000000000000000001" } } });
send({ jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "abelian_protocol_reference", arguments: {} } });

await waitCount(6);

const byId = Object.fromEntries(responses.map((r) => [r.id, r]));
assert.equal(byId[1].result.serverInfo.name, "abelian-mcp");
assert.equal(byId[2].result.tools.length, 10);
assert.equal(JSON.parse(byId[3].result.content[0].text).blocks, 584806);
assert.equal(JSON.parse(byId[4].result.content[0].text).decimal, 256);
assert.equal(JSON.parse(byId[5].result.content[0].text).weiDecimal, "1000000000000000000");
assert.equal(JSON.parse(byId[6].result.content[0].text).layer2.name, "QDay");

child.kill();
mockAbec.close();
mockQday.close();
console.log("ALL 6 MCP E2E TESTS PASSED!");
