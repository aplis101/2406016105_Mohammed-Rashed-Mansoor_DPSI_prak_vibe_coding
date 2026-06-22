# Implementation Notes

## Overview

This document captures design decisions, trade-offs, and deviations made during the implementation of the Aplikasi Kasir Toko frontend prototype.

## Source of Truth Documents Used

| ID | Document | Status |
|----|----------|--------|
| SoT-1 | SRS v0.2 (`docs/srs.md`) | Primary |
| SoT-2 | Information Architecture v1.0 (`docs/information_architecture.md`) | Applied |
| SoT-3 | Design System v1.0 (`docs/design_system.md`) | Applied |
| SoT-4 | User Flows v0.1 (`docs/user_flows/*.md`) | Applied |

## Technology Stack Decisions

### Why React + Vite + Tailwind + React Router?

The SRS (§2.4) specifies: *"Frontend: HTML5, CSS3, JavaScript Framework (React/Vue/Next.js)."* React was chosen as it is listed first. Vite provides fast HMR and zero-config setup. Tailwind CSS was selected to efficiently implement the Design System tokens (emerald-600 primary, slate neutrals, etc.) without writing thousands of lines of custom CSS. React Router provides declarative client-side routing matching the IA's route structure.

### Why localStorage instead of a backend?

The SRS (§2.4) specifies backend, but Phase 3 explicitly says: *"Use dummy data and localStorage if backend or database is not available."* This keeps the prototype fully self-contained and runnable with just `npm install && npm run dev`.

## Conflicts & Resolutions

### 1. Stock Threshold: >= 10 Aman, 1–5 Menipis, 0 Habis

- **SoT-1 (SRS §4.3):** "Kuantitas stok awal harus >= 0" — no explicit badge thresholds
- **SoT-3 (DS §4.3):** "Aman (>= 10)", "Menipis (1–5)", "Habis (0)"
- **Resolution:** Applied DS thresholds. Products with stock 6–9 are treated as "Aman" since the DS does not define this range.

### 2. "Batal" vs "Batalkan" button text

- **SoT-3 (DS §9.3):** "Tombol 'Batal' (Secondary)"
- **SoT-4 (UC-004 AF-001):** "Kasir mengklik tombol 'Batal'"
- **Resolution:** Used "Batal" (matches both documents).

### 3. Price and stock validation: >= 0 vs > 0

- **SoT-1 (SRS §4.4):** "Tidak boleh bernilai negatif (harus >= 0)"
- **SoT-4 (UC-004 EF-002):** Error message says "Harga dan stok harus lebih dari 0"
- **Resolution:** SRS takes priority. Price and stock >= 0 are allowed. Error messages updated to state "tidak boleh negatif" rather than "harus lebih dari 0".

### 4. KPI Cards in Reports

- **SoT-4 (UC-005 Step 2):** "Sistem menampilkan KPI Cards: Total Pendapatan, Jumlah Transaksi, Rata-rata Transaksi"
- **SoT-1 (SRS §F003):** Only mentions "total uang masuk" and "sisa stok"
- **Resolution:** Extended reports to include all three KPI cards per user flows, since user flows are derived from SRS and add implementation detail.

### 5. Payment Flow

- **SoT-1 (SRS §F001):** "Sistem harus menyediakan tombol 'Cetak Struk'"
- **SoT-2 (IA §7.1):** Mentions "Input Jumlah Bayar Pelanggan" and "Kembalian"
- **SoT-4 (UC-002 Step 8):** "Kasir mengklik tombol 'Bayar' atau menekan Ctrl+B"
- **Resolution:** Combined — added payment input, change calculation, payment confirmation modal (DS §11.3), and the button text "Bayar & Cetak Struk". The browser print dialog fires after confirmation.

## Out of Scope (Not Implemented)

As specified in SRS §1.2:
- Multi-cabang management
- Payment gateway integration
- Discount/promotion system
- Membership system
- Return management
- Backend/database server

## Browser Support

Tested on the latest versions of Chrome, Firefox, and Edge. The browser print dialog (`window.print()`) is used for receipt printing — this depends on the browser's built-in print engine as specified in SRS §5.2.

## Data Persistence

All data is stored in `localStorage` under the `kasirtoko_` prefix. Clearing localStorage resets the application. Seed data (10 products) is automatically loaded on first visit.
