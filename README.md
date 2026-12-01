# sayabantucariinanda

Halaman Link Hub bergaya modern glassmorphism yang menampilkan **Nama Toko** dan **Produk Pilihan** (HP & Laptop) dengan tautan affiliate resmi Shopee dan Tokopedia.

## Fitur Utama
- **Spotlight Kartu Toko Pilihan** — Highlight khusus untuk toko rekomendasi bergaransi dengan tombol aksi cepat.
- **Kartu Produk Informatif** — Menampilkan badge marketplace, kategori ikon visual (HP, Laptop, Unit Minus), serta tag spesifikasi utama.
- **Pencarian Instan & Filter Kategori** — Cari berdasarkan nama saluran/toko/produk, spesifikasi, atau marketplace serta filter cepat (`Semua`, `Saluran WA`, `Nama Toko`, `Produk`).
- **Mode Gelap & Terang** — Dukungan tema Obsidian Dark dan Daylight Light yang tersimpan otomatis.
- **Salin & Bagikan Cepat** — Salin tautan per item atau bagikan halaman dengan notifikasi toast interaktif.

## Keamanan
- **Content-Security-Policy (CSP) Ketat** — Memblokir inline script, inline style, inline event handler, frame, worker, object, dan koneksi keluar (`connect-src 'none'`).
- **Allowlist Domain Marketplace & Saluran HTTPS** — JavaScript memvalidasi setiap klik & salin tautan agar hanya mengarah ke domain resmi Shopee, Tokopedia, dan WhatsApp lewat HTTPS.
- **Anti-Clickjacking** — Proteksi frame-busting di `js/script.js` serta konfigurasi HTTP Security Headers di `_headers` (siap untuk Netlify/Cloudflare Pages).
- **Isolasi & Privasi** — Skrip dibungkus IIFE `'use strict'`, `rel="noopener noreferrer nofollow"`, `referrerpolicy="no-referrer"`, serta sanitasi URL halaman saat dibagikan.

## Struktur
- `index.html` — Struktur halaman, CSP hardening, dan daftar tautan affiliate
- `css/style.css` — Tema modern Dark/Light Aurora Glassmorphism responsif
- `js/script.js` — Pencarian instan, filter kategori, allowlist URL, anti-clickjacking, salin/bagikan tautan, dan tema
- `_headers` — Konfigurasi HTTP Security Headers (CSP, HSTS, X-Frame-Options, Permissions-Policy)
- `favicon.svg` — Ikon halaman
