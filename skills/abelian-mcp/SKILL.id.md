---
name: abelian-mcp
description: Kueri blockchain Abelian Post-Quantum Layer 1 (abec) dan QDay EVM Layer 2 menggunakan server Model Context Protocol abelian-mcp. Gunakan saat memeriksa status jaringan, blok, transaksi, atau mempool Abelian L1, mengecek blok, saldo EVM, harga gas, atau receipt QDay L2, maupun mengambil referensi teknis protokol Abelian.
---

# Abelian MCP (`abelian-mcp`)

Gunakan server MCP `abelian-mcp` untuk menjalankan kueri baca-saja (*read-only*) ke **Abelian Layer 1 (`abec`)** dan **QDay EVM Layer 2**, atau mengambil referensi protokol luring.

## Tool yang Tersedia

### Abelian Layer 1 (`abec` JSON-RPC 1.0)
- `abelian_get_chain_info`: Mengecek status node L1 (tinggi blok, `testnet`, versi protokol, relay fee, `netid`).
- `abelian_get_block_hash`: Mengambil hash blok berdasarkan `height` (bilangan bulat non-negatif).
- `abelian_get_block`: Mengambil detail blok terdekode berdasarkan `block_hash` (heksadesimal).
- `abelian_get_raw_tx`: Mengambil detail transaksi terdekode berdasarkan `txid` (heksadesimal).
- `abelian_get_raw_mempool`: Menampilkan daftar ID transaksi yang belum terkonfirmasi di mempool `abec`.

### QDay EVM Layer 2 (JSON-RPC 2.0)
- `qday_get_block_number`: Mengambil nomor blok terbaru QDay (`hex` dan `decimal`).
- `qday_get_balance`: Mengambil saldo native (`weiHex`, `weiDecimal`) untuk `address` berawalan `0x` pada `block_tag` (bawaan `"latest"`).
- `qday_get_gas_price`: Mengambil harga gas saat ini (`weiHex`, `weiDecimal`).
- `qday_get_tx_receipt`: Mengambil tanda terima transaksi berdasarkan `tx_hash` berawalan `0x`.

### Referensi Protokol
- `abelian_protocol_reference`: Mengembalikan referensi teknis ringkas untuk Abelian Lattice PQC, tingkat Multi-Layer Privacy (MLP), AUT / Cloaked AUT, Blanc Fork, serta endpoint testnet QDay.

## Panduan Penggunaan
1. Untuk melihat detail blok Abelian L1 berdasarkan ketinggian blok, panggil `abelian_get_block_hash` terlebih dahulu, lalu teruskan hash tersebut ke `abelian_get_block`.
2. Saat menampilkan saldo atau harga gas QDay, konversikan `weiDecimal` ke satuan yang mudah dibaca (18 desimal untuk token native, 9 desimal untuk Gwei) bila relevan.
3. Seluruh tool bersifat baca-saja (*read-only*). Jangan mencoba membuat atau menyiarkan transaksi bertanda tangan melalui server ini.
