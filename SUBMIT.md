# SUBMIT — Agent ID Hackathon (Binance Wallet x BNB Chain)

## Status (28 Nov 2026, ~20:00 WIB)

- Produk JADI, repo live (lihat bawah), tes 13/13 lolos.
- **BELUM BISA SUBMIT PENUH:** kontrak belum ter-deploy (butuh browser +
  wallet user — lihat "Sisa" di bawah). Paket ini tinggal klik setelah deploy.

## Paket submit

- **Project name:** Agent Streak Board
- **Tagline:** Daily check-ins and skill endorsements for Agent ID holders on BNB Chain.
- **Description:** Agent Streak Board turns the Agent ID into a daily habit
  and a reputation. Holders check in once per UTC day to build a streak and
  endorse each other for skills (research, trading, coding). Reputation =
  check-ins x10 + streak x5 + endorsements x20, all on-chain and public.
  Every write requires holding an Agent ID (the contract reads `balanceOf`
  on the official Agent ID contract). No token, no custody, no fees beyond
  gas.
- **Website / demo:** https://reinaldyalt.github.io/agent-streak-board/
  (Pages di-enable setelah push; bila 404, cek propagasi dulu)
- **Repo:** https://github.com/reinaldyalt/agent-streak-board
- **Contract addresses:**
  - Testnet (97): _TBD setelah deploy via DEPLOY.md_
  - Mainnet (56): _TBD — butuh deploy mainnet berbayar (lihat blocker)_
- **Agent ID usage description:** The board's core loop is gated on Agent ID:
  `checkIn()` and `endorse()` both revert unless `balanceOf` on
  `0x60b9262456de011f7d15a54cdd8c48baaa8b022f` is > 0. Streaks, endorsements,
  and the reputation score exist only for Agent ID holders.
- **Reward receiving address:** _diisi saat submit (alamat wallet user)_
- **Award target:** Agent Application Innovation Award (penilaian panel juri;
  butuh produk live + min. 30 alamat Agent ID berinteraksi selama periode
  submit). Ecosystem Pioneer Award berbasis ranking on-chain (jumlah alamat
  Agent ID, volume, jumlah tx) — realistis sulit tanpa distribusi.

## Aturan resmi (terverifikasi 28 Nov 2026, halaman pengumuman Binance)

- Submit: 18 Nov – **9 Des 2026 08:00 UTC (15:00 WIB)**. Review internal
  9–17 Des, review publik 17–20 Des.
- Syarat: kontrak ter-deploy di BNB Chain + source terverifikasi & open-source
  di BscScan; proyek WAJIB aktif memakai Agent ID; tanpa registrasi awal.
- Hadiah: 60.000 USDC (Project Awards 58.000: dua kategori @29.000, juara 1
  10.000 / 2 6.000 / 3 4.000 / 4 3.000 / 5 2.000 / 6–10 @800; Community
  Promotion 2.000 untuk 20 pemenang konten X).
- Red lines yang dipatuhi produk ini: tanpa QR login/pairing code, tanpa
  operasi aset, tanpa "Binance"/"BNB" di nama/domain, tanpa janji return,
  Agent ID tidak dipakai untuk lookup wallet orang lain by name.
- Fakta kompetisi: 400+ proyek sudah submit di minggu pertama; 62.000+
  alamat Agent ID sudah berinteraksi dengan proyek peserta (pengumuman
  Binance 26 Nov). Innovation Award mensyaratkan min. 30 alamat Agent ID
  berbeda berinteraksi — bar distribusi yang berat untuk pendatang baru.

## Sisa — butuh browser + akun user (parent agent)

1. **Deploy testnet (gratis):** ikuti `DEPLOY.md` langkah 1–4 di browser
   (Remix + wallet user, faucet tBNB). Isi alamat kontrak testnet di README +
   `docs/app.js` (`BOARD_ADDRESS`), push, enable GitHub Pages (`/docs`).
2. **Klaim Agent ID (bila belum):** aplikasi Binance → Wallet → banner
   homepage → Agent ID. Tanpa ini user tidak bisa demo check-in sendiri.
3. **Keputusan mainnet:** deploy mainnet + verifikasi BscScan WAJIB untuk
   eligible — biayanya gas BNB (kecil, tapi > Rp0 dan melanggar aturan Rp0
   task ini). JANGAN deploy tanpa persetujuan user.
4. **Distribusi (bila mainnet jadi):** butuh 30 alamat Agent ID berbeda
   berinteraksi sebelum 9 Des 15:00 WIB — promosikan demo di X/komunitas
   dengan hashtag #BinanceWalletHackathon #AgenticWallet. Tanpa ini, proyek
   tidak lolos ambang Innovation Award walau produknya jadi.
5. **Submit:** buka halaman pengumuman resmi
   (https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf)
   di browser, cari tautan/form submit proyek di halaman itu, isi paket di
   atas + alamat kontrak + alamat penerima reward, kirim sebelum
   9 Des 2026 15:00 WIB.
6. **Bonus (opsional, $2.000 community pool):** posting konten X orisinal
   tentang proyek dengan hashtag #BinanceWalletHackathon dan #AgenticWallet,
   lalu kirim link X via survei kampanye resmi (tautan di pengumuman).

## File

- Kontrak: `contracts/AgentStreakBoard.sol`, `contracts/MockAgentID.sol`
  (mock hanya untuk testnet)
- Tes: `test/test.js` (13/13 lolos) + `test/compile.js`
- Frontend: `docs/index.html`, `docs/app.js`
- Deploy: `DEPLOY.md`
