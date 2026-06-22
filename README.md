# Aplikasi Kasir Toko

**Web-Based Point of Sale (POS) — Frontend Prototype**

Aplikasi Kasir Toko adalah sistem POS berbasis web untuk pencatatan transaksi penjualan, manajemen stok, dan laporan pendapatan harian/bulanan.

## Tech Stack

- **React 18** — UI framework
- **Vite 5** — Build tool
- **Tailwind CSS 3** — Utility-first styling
- **React Router 6** — Client-side routing
- **localStorage** — Data persistence (no backend required)

## Install & Run

```bash
npm install
npm run dev
```

Open the URL shown in terminal (default: `http://localhost:5173`).

## Login

| Username | Password |
|----------|----------|
| `kasir`  | `12345`  |

## Features

| # | Feature | Page |
|---|---------|------|
| F001 | Pencatatan Transaksi Penjualan & Cetak Struk | `/transaksi` |
| F002 | Manajemen Stok (Tambah Barang Baru) | `/stok` |
| F003 | Laporan Pendapatan & Stok Harian | `/laporan/harian` |
| F004 | Laporan Pendapatan & Stok Bulanan | `/laporan/bulanan` |

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `F2` / `Ctrl+C` | Focus product search |
| `Ctrl+B` | Open payment confirmation |
| `Enter` | Confirm payment / confirm clear cart |

## How to Test

1. **Login** — Use `kasir` / `12345`
2. **Create transaction** — Click a product card, adjust qty with +/- buttons, enter payment amount, click "Bayar & Cetak Struk"
3. **Add product** — Go to Kelola Stok, click "Tambah Barang Baru", fill form, click Simpan
4. **View daily report** — Go to Laporan Harian, see KPI cards and today's transactions
5. **View monthly report** — Go to Laporan Bulanan, filter by month/year, see recap table and chart
6. **Print function** — On payment confirmation, browser print dialog opens (receipt includes store name, items, totals, date)

## Reset Data

To reset all data (products, transactions, session), run this in browser console:

```js
localStorage.clear();
```

Then refresh the page.

## Project Structure

```
├── index.html              # Vite entry
├── src/
│   ├── main.jsx            # React root + providers
│   ├── App.jsx             # Router setup
│   ├── index.css           # Tailwind + component classes
│   ├── db/index.js         # localStorage data layer
│   ├── store/auth.jsx      # Auth context (login/logout)
│   ├── utils/helpers.js    # Formatting, escape, stock badge
│   ├── components/
│   │   ├── Layout.jsx      # Sidebar + TopBar wrapper
│   │   ├── Sidebar.jsx     # Navigation sidebar
│   │   ├── TopBar.jsx      # Top bar with user menu dropdown
│   │   └── ProtectedRoute.jsx  # Auth guard
│   └── pages/
│       ├── LoginPage.jsx
│       ├── TransactionPage.jsx
│       ├── StockPage.jsx
│       ├── DailyReportPage.jsx
│       ├── MonthlyReportPage.jsx
│       └── NotFoundPage.jsx
├── docs/                   # Source of Truth documents
├── tailwind.config.js
├── vite.config.js
└── package.json
```
