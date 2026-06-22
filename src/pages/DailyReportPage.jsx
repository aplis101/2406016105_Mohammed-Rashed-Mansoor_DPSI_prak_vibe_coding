import { useState, useEffect, useCallback } from 'react';
import { DB } from '../db';
import { fmt, stockBadge, escapeHtml } from '../utils/helpers';

export default function DailyReportPage() {
  const [txs, setTxs] = useState([]);
  const [products, setProducts] = useState([]);
  const [detailTx, setDetailTx] = useState(null);
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];

  const refresh = useCallback(() => {
    setTxs(DB.getTransactionsByDate(dateStr));
    setProducts(DB.getProducts());
  }, [dateStr]);

  useEffect(() => { refresh(); }, [refresh]);

  const count = txs.length;
  const total = txs.reduce((s, t) => s + t.total, 0);
  const avg = count > 0 ? Math.round(total / count) : 0;
  const sortedProducts = [...products].sort((a, b) => a.stock - b.stock);
  const lowStock = products.filter(p => p.stock <= 5);

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <h2 className="font-bold text-[22px] text-text-main">Laporan Pendapatan &amp; Stok Harian</h2>
        <span className="text-sm text-text-muted whitespace-nowrap">
          {today.toLocaleDateString('id-ID', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
        </span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <div className="card p-5">
          <div className="text-sm font-semibold text-text-muted mb-1.5">Total Uang Masuk (Omzet Kotor)</div>
          <div className="text-[30px] font-bold text-primary">Rp {fmt(total)}</div>
        </div>
        <div className="card p-5">
          <div className="text-sm font-semibold text-text-muted mb-1.5">Jumlah Transaksi</div>
          <div className="text-[30px] font-bold text-text-main">{count}</div>
        </div>
        <div className="card p-5">
          <div className="text-sm font-semibold text-text-muted mb-1.5">Rata-rata per Transaksi</div>
          <div className="text-[30px] font-bold text-text-main">Rp {fmt(avg)}</div>
        </div>
      </div>

      {/* Transaction List */}
      <div className="card p-5 mb-4">
        <h3 className="font-semibold text-[17px] mb-3">Daftar Transaksi Hari Ini</h3>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>Waktu</th><th>ID Transaksi</th><th>Item</th><th>Total</th></tr></thead>
            <tbody>
              {txs.map(tx => {
                const time = new Date(tx.date).toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' });
                const items = tx.items.reduce((s, i) => s + i.quantity, 0);
                return (
                  <tr key={tx.id} className="clickable cursor-pointer" onClick={() => setDetailTx(detailTx?.id === tx.id ? null : tx)}>
                    <td>{time}</td><td className="text-text-muted text-xs">{tx.id}</td><td>{items} item</td><td className="font-semibold">Rp {fmt(tx.total)}</td>
                  </tr>
                );
              })}
              {txs.length === 0 && <tr><td colSpan={4} className="text-center text-slate-400 py-6">Tidak ada transaksi hari ini.</td></tr>}
            </tbody>
          </table>
        </div>
        {detailTx && (
          <div className="mt-3 p-4 bg-slate-50 border border-border rounded-lg">
            <h4 className="font-semibold text-sm mb-2">Detail Transaksi: {detailTx.id} ({new Date(detailTx.date).toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' })})</h4>
            <table className="w-full text-xs border-collapse">
              <thead><tr><th className="text-left py-1.5 px-2 font-semibold text-text-muted border-b border-border">Produk</th><th className="text-left py-1.5 px-2 font-semibold text-text-muted border-b border-border">Jumlah</th><th className="text-right py-1.5 px-2 font-semibold text-text-muted border-b border-border">Harga</th><th className="text-right py-1.5 px-2 font-semibold text-text-muted border-b border-border">Subtotal</th></tr></thead>
              <tbody>
                {detailTx.items.map((i, idx) => (
                  <tr key={idx}><td className="py-1.5 px-2 border-b border-slate-100">{i.productName}</td><td className="py-1.5 px-2 border-b border-slate-100">{i.quantity}</td><td className="py-1.5 px-2 border-b border-slate-100 text-right">Rp {fmt(i.price)}</td><td className="py-1.5 px-2 border-b border-slate-100 text-right font-semibold">Rp {fmt(i.subtotal)}</td></tr>
                ))}
              </tbody>
              <tfoot><tr><td colSpan={3} className="text-right py-1.5 px-2 font-bold">Total</td><td className="text-right py-1.5 px-2 font-bold">Rp {fmt(detailTx.total)}</td></tr></tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Stock Status */}
      <div className="card p-5 mb-4">
        <h3 className="font-semibold text-[17px] mb-3">Sisa Stok Terkini</h3>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>Nama Barang</th><th>Sisa Stok</th><th>Status</th></tr></thead>
            <tbody>
              {sortedProducts.map(p => {
                const b = stockBadge(p.stock);
                return <tr key={p.id}><td>{p.name}</td><td>{p.stock}</td><td><span className={`stock-badge ${b.cls}`}>{b.text}</span></td></tr>;
              })}
              {products.length === 0 && <tr><td colSpan={3} className="text-center text-slate-400 py-6">Tidak ada data stok.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Restock Alert */}
      {lowStock.length > 0 && (
        <div className="card p-5 border-l-4 border-red-500">
          <h3 className="font-semibold text-[17px] text-red-500 mb-2">&#9888; Perhatian &mdash; Barang Perlu Restok</h3>
          <ul className="space-y-1">
            {lowStock.map(p => (
              <li key={p.id} className="text-sm">&#8226; {p.name} &mdash; Stok: {p.stock} {p.stock <= 0 ? '(Habis)' : '(Menipis)'}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
