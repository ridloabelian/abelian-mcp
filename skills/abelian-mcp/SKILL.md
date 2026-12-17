---
name: abelian-mcp
description: Query Abelian Post-Quantum Layer 1 (abec) and QDay EVM Layer 2 blockchains using the abelian-mcp Model Context Protocol server. Use when checking Abelian L1 chain status, blocks, transactions, or mempool, inspecting QDay L2 blocks, EVM balances, gas prices, or receipts, or retrieving Abelian protocol technical references.
---

# Abelian MCP (`abelian-mcp`)

Use the `abelian-mcp` MCP server to perform read-only queries against **Abelian Layer 1 (`abec`)** and **QDay EVM Layer 2**, or to fetch offline protocol references.

## Available Tools

### Abelian Layer 1 (`abec` JSON-RPC 1.0)
- `abelian_get_chain_info`: Check L1 node status (block height, `testnet`, protocol version, relay fee, `netid`).
- `abelian_get_block_hash`: Look up a block hash by `height` (non-negative integer).
- `abelian_get_block`: Fetch decoded block data by `block_hash` (hex).
- `abelian_get_raw_tx`: Fetch decoded transaction data by `txid` (hex).
- `abelian_get_raw_mempool`: List unconfirmed transaction IDs currently in the `abec` mempool.

### QDay EVM Layer 2 (JSON-RPC 2.0)
- `qday_get_block_number`: Get the latest QDay block number (`hex` and `decimal`).
- `qday_get_balance`: Get native balance (`weiHex`, `weiDecimal`) for a `0x`-prefixed `address` at `block_tag` (default `"latest"`).
- `qday_get_gas_price`: Get current gas price (`weiHex`, `weiDecimal`).
- `qday_get_tx_receipt`: Get transaction receipt by `0x`-prefixed `tx_hash`.

### Protocol Reference
- `abelian_protocol_reference`: Fetch quick technical reference for Abelian Lattice PQC, Multi-Layer Privacy (MLP) tiers, AUT / Cloaked AUT, Blanc Fork, and QDay testnet endpoints.

## Usage Guidelines
1. When looking up an Abelian L1 block by height, call `abelian_get_block_hash` first, then pass the returned hash to `abelian_get_block`.
2. When presenting QDay balances or gas prices, convert `weiDecimal` into human-readable units (18 decimals for native token, 9 decimals for Gwei) alongside the raw value when helpful.
3. All tools are strictly read-only. Do not attempt to construct or broadcast signed transactions through this server.
