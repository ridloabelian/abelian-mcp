<div align="center">

# abelian-mcp

**Zero-dependency Model Context Protocol (MCP) server for the Abelian Post-Quantum Layer 1 (`abec`) and QDay EVM Layer 2.**

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)
[![MCP](https://img.shields.io/badge/MCP-2024--11--05-blue)](https://modelcontextprotocol.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**English** | [Bahasa Indonesia](README.id.md)

</div>

---

`abelian-mcp` connects AI agents (**Claude Desktop**, **Cursor**, **Gemini CLI**, **Antigravity**, and any stdio-compatible MCP client) directly to an **Abelian (`abec`)** post-quantum Layer 1 node and **QDay EVM Layer 2** JSON-RPC endpoints—with **zero external npm dependencies**.

## Highlights

- **Zero Dependencies**: Built strictly on Node.js built-in modules (`node:readline`, `node:url`, `node:path`, native `fetch`)—no `node_modules` bloat or supply-chain overhead.
- **Dual-Layer Coverage**: Query both **Abelian L1 (`abec` JSON-RPC 1.0)** and **QDay EVM L2 (JSON-RPC 2.0)** from a single lightweight MCP server.
- **Read-Only & Safe by Design**: Exposes 10 read-only inspection and protocol-reference tools—no private keys, no signing, and no state-mutating transactions.
- **Built-In Protocol Reference**: Ships with an offline technical reference covering Abelian's Lattice PQC (`Module-SIS` / `Module-LWE`, `PQRingCT` / `PQRingCTX`), Multi-Layer Privacy (MLP) tiers, AUT / Cloaked AUT, the Blanc Fork, and QDay L2 endpoints.

## Architecture

```mermaid
flowchart LR
    Agent["AI Agent<br/>(Claude Desktop / Cursor / Gemini CLI)"] -->|"JSON-RPC 2.0<br/>(stdio)"| MCP["abelian-mcp<br/>(Zero-Dependency Node.js ESM)"]
    MCP -->|"JSON-RPC 1.0<br/>(HTTP Basic Auth)"| ABEC["Abelian L1 (abec)<br/>Post-Quantum UTXO Node"]
    MCP -->|"JSON-RPC 2.0<br/>(HTTPS)"| QDAY["QDay EVM L2<br/>Quantum-Resistant Rollup"]
    MCP -->|"Offline"| REF["Protocol Reference<br/>(Lattice PQC / MLP / AUT / Blanc Fork)"]
```

## Exposed MCP Tools (10)

### Abelian Layer 1 (`abec`)

| Tool | RPC Method | Parameters | Description |
| :--- | :--- | :--- | :--- |
| `abelian_get_chain_info` | `getinfo` | — | Fetch L1 chain status: block height, testnet flag, protocol version, relay fee, and `netid`. |
| `abelian_get_block_hash` | `getblockhash` | `height` *(integer, ≥ 0, required)* | Retrieve the L1 block hash at a specific block height. |
| `abelian_get_block` | `getblockabe` | `block_hash` *(string, required)* | Fetch decoded Abelian L1 block details by hex block hash. |
| `abelian_get_raw_tx` | `getrawtransaction` | `txid` *(string, required)* | Fetch decoded Abelian L1 transaction details by hex transaction ID. |
| `abelian_get_raw_mempool` | `getrawmempool` | — | List unconfirmed transaction IDs currently in the `abec` mempool. |

### QDay EVM Layer 2

| Tool | RPC Method | Parameters | Description |
| :--- | :--- | :--- | :--- |
| `qday_get_block_number` | `eth_blockNumber` | — | Fetch the latest QDay L2 block number (returns both `hex` and `decimal`). |
| `qday_get_balance` | `eth_getBalance` | `address` *(string, required)*, `block_tag` *(string, default `"latest"`)* | Fetch native balance of a `0x`-prefixed EVM address (`weiHex` and `weiDecimal`). |
| `qday_get_gas_price` | `eth_gasPrice` | — | Fetch current QDay L2 gas price (`weiHex` and `weiDecimal`). |
| `qday_get_tx_receipt` | `eth_getTransactionReceipt` | `tx_hash` *(string, required)* | Fetch transaction receipt by `0x`-prefixed hash on QDay L2. |

### Protocol Reference

| Tool | Source | Parameters | Description |
| :--- | :--- | :--- | :--- |
| `abelian_protocol_reference` | Built-in | — | Return quick technical reference for Abelian L1 (Lattice PQC, MLP privacy tiers, AUT, Blanc Fork) and QDay L2 testnet endpoints. |

## Quick Start

**Requirements:** Node.js `>= 18.0.0`

```bash
git clone https://github.com/ridloabelian/abelian-mcp.git
cd abelian-mcp

# Copy environment template (optional for local testing)
cp .env.example .env

# Run the built-in E2E test suite against local mock RPC servers
npm test

# Start the stdio MCP server
npm start
```

Optional global CLI installation:

```bash
npm link
abelian-mcp
```

## Configuration

Configure the server via environment variables (see [`.env.example`](.env.example)):

| Variable | Default | Description |
| :--- | :--- | :--- |
| `ABELIAN_RPC_URL` | `http://127.0.0.1:8667` | Abelian `abec` JSON-RPC endpoint URL |
| `ABELIAN_RPC_USER` | *(empty)* | HTTP Basic Auth username for `abec` RPC |
| `ABELIAN_RPC_PASS` | *(empty)* | HTTP Basic Auth password for `abec` RPC |
| `QDAY_RPC_URL` | `https://testnet-rpc-00.qday.info/` | QDay EVM Layer 2 JSON-RPC endpoint URL |
| `ABELIAN_RPC_TIMEOUT_MS` | `15000` | HTTP request timeout in milliseconds |

## MCP Client Setup

### Claude Desktop / Cursor / Gemini CLI

Add `abelian` to your MCP client configuration (`claude_desktop_config.json`, `.cursor/mcp.json`, or `~/.gemini/settings.json`):

```json
{
  "mcpServers": {
    "abelian": {
      "command": "node",
      "args": ["/absolute/path/to/abelian-mcp/index.mjs"],
      "env": {
        "ABELIAN_RPC_URL": "http://127.0.0.1:8667",
        "ABELIAN_RPC_USER": "your_rpc_user",
        "ABELIAN_RPC_PASS": "your_rpc_pass",
        "QDAY_RPC_URL": "https://testnet-rpc-00.qday.info/",
        "ABELIAN_RPC_TIMEOUT_MS": "15000"
      }
    }
  }
}
```

## Agent Skill (`npx skills add`)

This repository packages an agent skill under [`skills/abelian-mcp/SKILL.md`](skills/abelian-mcp/SKILL.md) (with an Indonesian version at [`skills/abelian-mcp/SKILL.id.md`](skills/abelian-mcp/SKILL.id.md)) so AI coding agents know when and how to invoke each tool:

```bash
npx skills add ridloabelian/abelian-mcp
```

## Example Prompts

Once connected, try asking your AI assistant:

- *"Check the current block height and mempool count on my local Abelian `abec` node."*
- *"Get the latest block number and current gas price on QDay testnet."*
- *"Check the QDay balance for `0x0000000000000000000000000000000000000001`."*
- *"Summarize Abelian's Multi-Layer Privacy tiers and the Blanc Fork cryptographic agility roadmap."*

## Testing

`npm test` spawns `index.mjs` over stdio against two ephemeral local HTTP mock servers (`abec` JSON-RPC 1.0 and QDay JSON-RPC 2.0) and validates 6 end-to-end MCP calls (`initialize`, `tools/list`, `abelian_get_chain_info`, `qday_get_block_number`, `qday_get_balance`, and `abelian_protocol_reference`):

```bash
npm test
# ALL 6 MCP E2E TESTS PASSED!
```

## Ecosystem Links

- [Abelian Official GitHub (`pqabelian`)](https://github.com/pqabelian)
- [QDay Testnet Explorer](https://testnet-explorer.qday.info/)
- [Model Context Protocol Specification](https://modelcontextprotocol.io/)

## License

[MIT](LICENSE) © 2026 Ridlo Abelian
