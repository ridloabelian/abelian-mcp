# abelian-mcp

Zero-dependency **Model Context Protocol (MCP)** server connecting AI agents (Claude Desktop, Cursor, Gemini CLI) directly to the **Abelian Post-Quantum Layer 1 (`abec`)** JSON-RPC API and **QDay EVM Layer 2** JSON-RPC endpoints.

## Features (10 Tools)
- **Abelian L1 (`abec`)**: `abelian_get_chain_info`, `abelian_get_block_hash`, `abelian_get_block`, `abelian_get_raw_tx`, `abelian_get_raw_mempool`
- **QDay EVM Layer 2**: `qday_get_block_number`, `qday_get_balance`, `qday_get_gas_price`, `qday_get_tx_receipt`
- **Protocol Reference**: `abelian_protocol_reference` (Lattice PQC, Multi-Layer Privacy tiers, AUT, Blanc Fork, QDay endpoints)

## Quick Start

```bash
git clone https://github.com/ridloabelian/abelian-mcp.git
cd abelian-mcp
npm test
```

## MCP Client Configuration (Claude Desktop / Cursor / Gemini CLI)

```json
{
  "mcpServers": {
    "abelian": {
      "command": "node",
      "args": ["/path/to/abelian-mcp/index.mjs"],
      "env": {
        "ABELIAN_RPC_URL": "http://127.0.0.1:8667",
        "ABELIAN_RPC_USER": "your_rpc_user",
        "ABELIAN_RPC_PASS": "your_rpc_pass",
        "QDAY_RPC_URL": "https://testnet-rpc-00.qday.info/"
      }
    }
  }
}
```

## License
MIT
