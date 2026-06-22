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

## Outside Source of Truth

Items listed below were implemented outside the scope of any SoT document but were deemed necessary or beneficial for a working, polished prototype.

### 1. Login Demo Credentials

- **What:** Username `kasir`, password `12345`
- **Why:** The SRS (§3.3) mentions authentication but provides no specific demo credentials. These credentials are hardcoded in `src/store/auth.jsx:10` for demo purposes.
- **Source:** Implementation decision outside SoT.

### 2. Seed Data (10 Products)

- **What:** 10 default products (Beras, Gula, Minyak, Telur, Kopi, Teh, Susu, Mie, Sabun, Shampo) automatically loaded on first visit
- **Why:** The SRS mentions products exist but does not specify seed data. Required for demo functionality.
- **Source:** Implementation decision outside SoT.

### 3. Collapsible Sidebar (260px / 80px)

- **What:** Sidebar collapses from 260px to 80px (icon-only mode) via toggle button
- **Why:** The IA (§6) specifies a sidebar layout but does not mention collapse behavior or specific widths. This improves usability on smaller screens.
- **Source:** Implementation decision outside SoT.

### 4. Mobile Hamburger Menu

- **What:** On screens < 768px, sidebar becomes a fixed overlay triggered by a hamburger button in TopBar, with a dark backdrop
- **Why:** Mobile responsiveness is not detailed in any SoT document. Required for demo on mobile viewports.
- **Source:** Implementation decision outside SoT.

### 5. Product Card Avatar Placeholder

- **What:** Product cards display the first letter of the product name in a colored circle/square as an image placeholder
- **Why:** No product image is specified in the Data Model (`docs/data_model.md`). A letter avatar avoids broken image icons.
- **Source:** Implementation decision outside SoT.

### 6. Keyboard Shortcuts

- **What:** F2 / Ctrl+C → focus search, Ctrl+B → checkout, Enter → confirm payment/clear cart
- **Why:** User flows mention keyboard interaction but do not specify exact key combinations. These shortcuts improve operational efficiency as expected in a POS system.
- **Source:** Implementation decision outside SoT.

### 7. Button Loading Spinner

- **What:** Payment button shows a CSS spinner and "Memproses" text while processing (300ms simulated delay)
- **Why:** No SoT document mentions loading states. Provides visual feedback during the payment simulation timeout.
- **Source:** Implementation decision outside SoT.

### 8. Empty States with SVG Icons

- **What:** Empty product search, empty cart, empty transaction list, and empty monthly data all display contextual SVG icons + helper text
- **Why:** User flows mention "Tidak ada data" but do not specify visual treatment. SVG icons improve user experience.
- **Source:** Implementation decision outside SoT.

### 9. Receipt Print via New Window (window.open)

- **What:** `printReceipt()` in `TransactionPage.jsx` opens a new browser window, writes receipt HTML, and calls `window.print()`
- **Why:** The SRS (§F001) requires "Cetak Struk" functionality but does not specify the implementation approach (hidden div vs new window vs dedicated print CSS). New window was chosen to avoid CSS inheritance issues with the main app styling.
- **Source:** Implementation decision outside SoT.

### 10. Cart State in React useState (Not localStorage)

- **What:** Shopping cart data is held in React component state and is not persisted
- **Why:** A POS cart is ephemeral per session. Persisting it would cause stale data issues. No SoT document specifies cart persistence behavior.
- **Source:** Implementation decision outside SoT.

### 11. Bar Chart via Canvas API

- **What:** Monthly report includes a bar chart rendered using the HTML5 Canvas API (instead of a chart library)
- **Why:** User flows (UC-006) mention a chart but do not specify technology. Canvas was chosen over a library (Chart.js, Recharts) to keep dependencies minimal.
- **Source:** Implementation decision outside SoT.

### 12. Low Stock Restock Alert Box

- **What:** Daily report shows a red left-border alert card listing products with stock <= 5, including "Habis" or "Menipis" labels
- **Why:** No SoT document specifies a restock alert. This improves inventory management awareness.
- **Source:** Implementation decision outside SoT.

### 13. Duplicate Logout Removal

- **What:** Sidebar "Keluar" button was removed; only the TopBar profile dropdown logout remains
- **Why:** Having two logout buttons was redundant and confusing. No SoT document specifies which component(s) should contain the logout action.
- **Source:** Implementation decision outside SoT.

### 14. Sidebar Full Height & Scrollable Nav

- **What:** Sidebar now uses `h-full` with `overflow-y-auto` on the navigation section to ensure it always fills the viewport height without clipping content
- **Why:** The sidebar appeared cut off at the bottom on some viewport sizes. No SoT document addresses sidebar height behavior.
- **Source:** Implementation decision outside SoT.

### 15. Baris Transaksi Klik untuk Detail

- **What:** Daily report transaction rows are clickable to expand/collapse item-level detail
- **Why:** User flows (UC-005) mention viewing transaction detail but do not specify expandable row UI. Clickable rows improve data density vs. opening a modal.
- **Source:** Implementation decision outside SoT.

### 16. Test Execution Completed (30 Test Cases)

- **What:** All 30 test cases from `docs/test_cases.md` were executed against the running prototype. Results: 24 PASS, 6 N/A, 0 FAIL.
- **Why:** Verification that implementation matches SoT requirements. Not directly specified in any SoT document.
- **Source:** Quality assurance activity outside SoT scope.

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
