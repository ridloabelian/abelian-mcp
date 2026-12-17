#!/usr/bin/env node
/**
 * abelian-mcp — Zero-dependency MCP Server for Abelian L1 (abec) & QDay EVM L2.
 * Implements Model Context Protocol (JSON-RPC 2.0 over stdio).
 */
import readline from "node:readline";
import { pathToFileURL } from "node:url";
import path from "node:path";

const ABELIAN_RPC_URL = process.env.ABELIAN_RPC_URL || "http://127.0.0.1:8667";
const ABELIAN_RPC_USER = process.env.ABELIAN_RPC_USER || "";
const ABELIAN_RPC_PASS = process.env.ABELIAN_RPC_PASS || "";
const QDAY_RPC_URL = process.env.QDAY_RPC_URL || "https://testnet-rpc-00.qday.info/";
const REQUEST_TIMEOUT_MS = Number(process.env.ABELIAN_RPC_TIMEOUT_MS || 15000);

const PROTOCOL_VERSION = "2024-11-05";

const SERVER_INFO = {
  name: "abelian-mcp",
  version: "0.1.0",
};

const TOOLS = [
  {
    name: "abelian_get_chain_info",
    description: "Fetch Abelian L1 blockchain status via abec JSON-RPC (getinfo): block height, testnet flag, protocol version, relay fee, netid.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "abelian_get_block_hash",
    description: "Get the Abelian L1 block hash at a specific block height (getblockhash).",
    inputSchema: {
      type: "object",
      properties: {
        height: { type: "integer", minimum: 0, description: "Block height" },
      },
      required: ["height"],
    },
  },
  {
    name: "abelian_get_block",
    description: "Fetch decoded Abelian L1 block details by block hash (getblockabe).",
    inputSchema: {
      type: "object",
      properties: {
        block_hash: { type: "string", description: "Hex block hash" },
      },
      required: ["block_hash"],
    },
  },
  {
    name: "abelian_get_raw_tx",
    description: "Fetch decoded Abelian L1 transaction details by txid (getrawtransaction).",
    inputSchema: {
      type: "object",
      properties: {
        txid: { type: "string", description: "Hex transaction ID" },
      },
      required: ["txid"],
    },
  },
  {
    name: "abelian_get_raw_mempool",
    description: "List unconfirmed transaction IDs currently in the abec mempool (getrawmempool).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "qday_get_block_number",
    description: "Fetch the latest block number on QDay EVM Layer 2 (eth_blockNumber).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "qday_get_balance",
    description: "Fetch native balance of an EVM address on QDay Layer 2 (eth_getBalance).",
    inputSchema: {
      type: "object",
      properties: {
        address: { type: "string", description: "0x-prefixed EVM address" },
        block_tag: { type: "string", default: "latest", description: "Block tag (latest, pending, or hex block number)" },
      },
      required: ["address"],
    },
  },
  {
    name: "qday_get_gas_price",
    description: "Fetch current gas price on QDay EVM Layer 2 (eth_gasPrice).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "qday_get_tx_receipt",
    description: "Fetch transaction receipt by hash on QDay EVM Layer 2 (eth_getTransactionReceipt).",
    inputSchema: {
      type: "object",
      properties: {
        tx_hash: { type: "string", description: "0x-prefixed transaction hash" },
      },
      required: ["tx_hash"],
    },
  },
  {
    name: "abelian_protocol_reference",
    description: "Return quick technical reference for Abelian L1 (Lattice PQC, MLP privacy tiers, AUT protocol, Blanc Fork) and QDay L2 endpoints.",
    inputSchema: { type: "object", properties: {} },
  },
];

async function rpcCall(url, method, params, { version = "1.0", user = "", pass = "" } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const headers = {
      "Content-Type": "application/json",
      "User-Agent": "abelian-mcp/0.1.0",
    };
    if (user || pass) {
      headers["Authorization"] = "Basic " + Buffer.from(`${user}:${pass}`).toString("base64");
    }
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({ jsonrpc: version, id: String(Date.now()), method, params }),
      signal: controller.signal,
    });
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${url}: ${text.slice(0, 200)}`);
    }
    const parsed = JSON.parse(text);
    if (parsed.error) {
      throw new Error(`RPC error ${parsed.error.code ?? ""}: ${parsed.error.message ?? JSON.stringify(parsed.error)}`);
    }
    return parsed.result;
  } finally {
    clearTimeout(timer);
  }
}

export async function handleToolCall(name, args = {}) {
  switch (name) {
    case "abelian_get_chain_info":
      return await rpcCall(ABELIAN_RPC_URL, "getinfo", [], { version: "1.0", user: ABELIAN_RPC_USER, pass: ABELIAN_RPC_PASS });
    case "abelian_get_block_hash":
      return await rpcCall(ABELIAN_RPC_URL, "getblockhash", [args.height], { version: "1.0", user: ABELIAN_RPC_USER, pass: ABELIAN_RPC_PASS });
    case "abelian_get_block":
      return await rpcCall(ABELIAN_RPC_URL, "getblockabe", [args.block_hash, 1], { version: "1.0", user: ABELIAN_RPC_USER, pass: ABELIAN_RPC_PASS });
    case "abelian_get_raw_tx":
      return await rpcCall(ABELIAN_RPC_URL, "getrawtransaction", [args.txid, true], { version: "1.0", user: ABELIAN_RPC_USER, pass: ABELIAN_RPC_PASS });
    case "abelian_get_raw_mempool":
      return await rpcCall(ABELIAN_RPC_URL, "getrawmempool", [false], { version: "1.0", user: ABELIAN_RPC_USER, pass: ABELIAN_RPC_PASS });
    case "qday_get_block_number": {
      const hex = await rpcCall(QDAY_RPC_URL, "eth_blockNumber", [], { version: "2.0" });
      return { hex, decimal: parseInt(hex, 16) };
    }
    case "qday_get_balance": {
      const hex = await rpcCall(QDAY_RPC_URL, "eth_getBalance", [args.address, args.block_tag || "latest"], { version: "2.0" });
      return { address: args.address, weiHex: hex, weiDecimal: BigInt(hex).toString() };
    }
    case "qday_get_gas_price": {
      const hex = await rpcCall(QDAY_RPC_URL, "eth_gasPrice", [], { version: "2.0" });
      return { weiHex: hex, weiDecimal: BigInt(hex).toString() };
    }
    case "qday_get_tx_receipt":
      return await rpcCall(QDAY_RPC_URL, "eth_getTransactionReceipt", [args.tx_hash], { version: "2.0" });
    case "abelian_protocol_reference":
      return {
        network: "Abelian (ABEL)",
        cryptography: "Lattice-based PQC (Module-SIS / Module-LWE, PQRingCT / PQRingCTX)",
        privacyTiers: ["Transparent", "Shielded (RingCT)", "Auditable Privacy (view-only key)"],
        tokenStandard: "AUT (Abelian User Token, including Cloaked AUT)",
        upcomingHardFork: "Blanc Fork (Cryptographic Agility: Lattice + Falcon + SPHINCS+ Dual Shielding)",
        layer2: {
          name: "QDay",
          type: "Quantum-Resistant EVM-Compatible Layer 2 (ZK-Rollup / PoS)",
          testnetRpc: ["https://testnet-rpc-00.qday.info/", "https://testnet-rpc-01.qday.info/"],
          testnetExplorer: "https://testnet-explorer.qday.info/",
        },
        repositories: "https://github.com/pqabelian",
      };
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function send(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

async function handleMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  const { id, method, params } = msg;

  if (method === "notifications/initialized") return;

  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        },
      });
      return;
    }

    if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
      return;
    }

    if (method === "tools/call") {
      const { name, arguments: toolArgs } = params || {};
      const data = await handleToolCall(name, toolArgs);
      send({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        },
      });
      return;
    }

    if (id !== undefined) {
      send({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
    }
  } catch (err) {
    if (id !== undefined) {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: `Error: ${err.message}` }],
        },
      });
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      handleMessage(JSON.parse(trimmed));
    } catch (e) {
      send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    }
  });
}
