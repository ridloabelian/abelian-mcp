<div align="center">

# abelian-mcp

**Server Model Context Protocol (MCP) tanpa dependensi untuk Abelian Post-Quantum Layer 1 (`abec`) dan QDay EVM Layer 2.**

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)
[![MCP](https://img.shields.io/badge/MCP-2024--11--05-blue)](https://modelcontextprotocol.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[English](README.md) | **Bahasa Indonesia**

</div>

---

`abelian-mcp` menghubungkan agen AI (**Claude Desktop**, **Cursor**, **Gemini CLI**, **Antigravity**, serta klien MCP berbasis stdio lainnya) langsung ke node **Abelian (`abec`)** post-quantum Layer 1 dan endpoint JSON-RPC **QDay EVM Layer 2**—tanpa satu pun dependensi eksternal npm.

## Keunggulan Utama

- **Zero Dependencies**: Dibangun murni menggunakan modul bawaan Node.js (`node:readline`, `node:url`, `node:path`, native `fetch`)—ringan tanpa beban `node_modules`.
- **Cakupan Dual-Layer**: Kueri **Abelian L1 (`abec` JSON-RPC 1.0)** dan **QDay EVM L2 (JSON-RPC 2.0)** dari satu server MCP yang ringkas.
- **Read-Only & Aman**: Menyediakan 10 alat inspeksi baca-saja dan referensi protokol—tanpa kunci privat, tanpa penandatanganan, dan tanpa transaksi pengubah status.
- **Referensi Protokol Bawaan**: Dilengkapi referensi teknis luring untuk kriptografi Lattice PQC Abelian (`Module-SIS` / `Module-LWE`, `PQRingCT` / `PQRingCTX`), tingkat Multi-Layer Privacy (MLP), AUT / Cloaked AUT, Blanc Fork, serta endpoint QDay L2.

## Arsitektur

```mermaid
flowchart LR
    Agent["Agen AI<br/>(Claude Desktop / Cursor / Gemini CLI)"] -->|"JSON-RPC 2.0<br/>(stdio)"| MCP["abelian-mcp<br/>(Zero-Dependency Node.js ESM)"]
    MCP -->|"JSON-RPC 1.0<br/>(HTTP Basic Auth)"| ABEC["Abelian L1 (abec)<br/>Node UTXO Post-Quantum"]
    MCP -->|"JSON-RPC 2.0<br/>(HTTPS)"| QDAY["QDay EVM L2<br/>Rollup Tahan Kuantum"]
    MCP -->|"Luring"| REF["Referensi Protokol<br/>(Lattice PQC / MLP / AUT / Blanc Fork)"]
```

## Daftar Tool MCP (10)

### Abelian Layer 1 (`abec`)

| Tool | Metode RPC | Parameter | Deskripsi |
| :--- | :--- | :--- | :--- |
| `abelian_get_chain_info` | `getinfo` | — | Mengambil status jaringan L1: tinggi blok, status testnet, versi protokol, relay fee, dan `netid`. |
| `abelian_get_block_hash` | `getblockhash` | `height` *(integer, ≥ 0, wajib)* | Mendapatkan hash blok L1 pada ketinggian blok tertentu. |
| `abelian_get_block` | `getblockabe` | `block_hash` *(string, wajib)* | Mengambil detail blok Abelian L1 yang sudah didekode berdasarkan hash blok heksadesimal. |
| `abelian_get_raw_tx` | `getrawtransaction` | `txid` *(string, wajib)* | Mengambil detail transaksi Abelian L1 yang sudah didekode berdasarkan txid heksadesimal. |
| `abelian_get_raw_mempool` | `getrawmempool` | — | Menampilkan daftar ID transaksi yang belum terkonfirmasi di mempool `abec`. |

### QDay EVM Layer 2

| Tool | Metode RPC | Parameter | Deskripsi |
| :--- | :--- | :--- | :--- |
| `qday_get_block_number` | `eth_blockNumber` | — | Mengambil nomor blok terbaru di QDay L2 (mengembalikan `hex` dan `decimal`). |
| `qday_get_balance` | `eth_getBalance` | `address` *(string, wajib)*, `block_tag` *(string, bawaan `"latest"`)* | Mengambil saldo native alamat EVM berawalan `0x` di QDay L2 (`weiHex` dan `weiDecimal`). |
| `qday_get_gas_price` | `eth_gasPrice` | — | Mengambil harga gas saat ini di QDay L2 (`weiHex` dan `weiDecimal`). |
| `qday_get_tx_receipt` | `eth_getTransactionReceipt` | `tx_hash` *(string, wajib)* | Mengambil tanda terima transaksi (*receipt*) berdasarkan hash berawalan `0x` di QDay L2. |

### Referensi Protokol

| Tool | Sumber | Parameter | Deskripsi |
| :--- | :--- | :--- | :--- |
| `abelian_protocol_reference` | Bawaan | — | Mengembalikan referensi teknis ringkas untuk Abelian L1 (Lattice PQC, tingkat privasi MLP, AUT, Blanc Fork) dan endpoint testnet QDay L2. |

## Mulai Cepat

**Prasyarat:** Node.js `>= 18.0.0`

```bash
git clone https://github.com/ridloabelian/abelian-mcp.git
cd abelian-mcp

# Salin templat variabel lingkungan (opsional untuk pengujian lokal)
cp .env.example .env

# Jalankan pengujian E2E bawaan terhadap mock RPC server lokal
npm test

# Jalankan server MCP (stdio)
npm start
```

Instalasi CLI global (opsional):

```bash
npm link
abelian-mcp
```

## Konfigurasi

Atur server melalui variabel lingkungan (lihat [`.env.example`](.env.example)):

| Variabel | Bawaan | Deskripsi |
| :--- | :--- | :--- |
| `ABELIAN_RPC_URL` | `http://127.0.0.1:8667` | URL endpoint JSON-RPC `abec` Abelian |
| `ABELIAN_RPC_USER` | *(kosong)* | Username HTTP Basic Auth untuk RPC `abec` |
| `ABELIAN_RPC_PASS` | *(kosong)* | Password HTTP Basic Auth untuk RPC `abec` |
| `QDAY_RPC_URL` | `https://testnet-rpc-00.qday.info/` | URL endpoint JSON-RPC QDay EVM Layer 2 |
| `ABELIAN_RPC_TIMEOUT_MS` | `15000` | Batas waktu permintaan HTTP dalam milidetik |

## Konfigurasi Klien MCP

### Claude Desktop / Cursor / Gemini CLI

Tambahkan `abelian` pada berkas konfigurasi klien MCP Anda (`claude_desktop_config.json`, `.cursor/mcp.json`, atau `~/.gemini/settings.json`):

```json
{
  "mcpServers": {
    "abelian": {
      "command": "node",
      "args": ["/path/absolut/ke/abelian-mcp/index.mjs"],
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

Repositori ini menyediakan paket *agent skill* di [`skills/abelian-mcp/SKILL.md`](skills/abelian-mcp/SKILL.md) (beserta versi bahasa Indonesia di [`skills/abelian-mcp/SKILL.id.md`](skills/abelian-mcp/SKILL.id.md)) agar agen AI memahami kapan dan bagaimana memanggil setiap tool:

```bash
npx skills add ridloabelian/abelian-mcp
```

## Contoh Prompt

Setelah terhubung, coba tanyakan pada asisten AI Anda:

- *"Cek tinggi blok terbaru dan jumlah transaksi di mempool node `abec` lokal saya."*
- *"Ambil nomor blok terbaru dan harga gas saat ini di testnet QDay."*
- *"Cek saldo QDay untuk alamat `0x0000000000000000000000000000000000000001`."*
- *"Ringkas tingkat privasi Multi-Layer Privacy (MLP) Abelian dan roadmap Blanc Fork."*

## Pengujian

Perintah `npm test` menjalankan `index.mjs` melalui stdio terhadap dua mock HTTP server lokal sementara (`abec` JSON-RPC 1.0 dan QDay JSON-RPC 2.0) untuk memvalidasi 6 skenario E2E (`initialize`, `tools/list`, `abelian_get_chain_info`, `qday_get_block_number`, `qday_get_balance`, dan `abelian_protocol_reference`):

```bash
npm test
# ALL 6 MCP E2E TESTS PASSED!
```

## Tautan Ekosistem

- [GitHub Resmi Abelian (`pqabelian`)](https://github.com/pqabelian)
- [QDay Testnet Explorer](https://testnet-explorer.qday.info/)
- [Spesifikasi Model Context Protocol](https://modelcontextprotocol.io/)

## Lisensi

[MIT](LICENSE) © 2026 Ridlo Abelian
