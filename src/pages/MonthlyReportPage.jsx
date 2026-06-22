import { useState, useEffect, useCallback, useRef } from 'react';
import { DB } from '../db';
import { fmt, stockBadge } from '../utils/helpers';

const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

export default function MonthlyReportPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [txs, setTxs] = useState([]);
  const canvasRef = useRef();

  const refresh = useCallback(() => {
    setTxs(DB.getTransactionsByMonth(month, year));
  }, [month, year]);

  useEffect(() => { refresh(); }, [refresh]);

  const count = txs.length;
  const total = txs.reduce((s, t) => s + t.total, 0);
  const avg = count > 0 ? Math.round(total / count) : 0;
  const products = DB.getProducts();
  const daysInMonth = new Date(year, month, 0).getDate();

  // Chart
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(100, rect.width - 40);
    const h = 200;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.scale(dpr, dpr);

    const data = [];
    let maxVal = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const dayTotal = DB.getTransactionsByDate(ds).reduce((s, tx) => s + tx.total, 0);
      data.push(dayTotal);
      if (dayTotal > maxVal) maxVal = dayTotal;
    }

    const pad = { top:16, bottom:22, left:8, right:8 };
    const cw = w - pad.left - pad.right;
    const ch = h - pad.top - pad.bottom;
    const barW = Math.max(3, Math.min(22, (cw / daysInMonth) - 2));
    ctx.clearRect(0, 0, w, h);

    if (maxVal === 0) {
      ctx.fillStyle = '#94a3b8'; ctx.font = '13px Noto Sans, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Belum ada data transaksi untuk periode ini', w / 2, h / 2);
      return;
    }

    ctx.strokeStyle = '#F1F5F9'; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (ch / 4) * i;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.font = '10px Noto Sans, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(fmt(Math.round((maxVal / 4) * (4 - i))), pad.left + 6, y + 3);
    }

    data.forEach((val, i) => {
      const x = pad.left + (cw / daysInMonth) * i + (cw / daysInMonth - barW) / 2;
      const bh = (val / maxVal) * ch;
      const y = pad.top + ch - bh;
      const grad = ctx.createLinearGradient(0, y, 0, pad.top + ch);
      grad.addColorStop(0, '#059669'); grad.addColorStop(1, '#34D399');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x + 3, y);
      ctx.lineTo(x + barW - 3, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + 3);
      ctx.lineTo(x + barW, y + bh - 3);
      ctx.quadraticCurveTo(x + barW, y + bh, x + barW - 3, y + bh);
      ctx.lineTo(x + 3, y + bh);
      ctx.quadraticCurveTo(x, y + bh, x, y + bh - 3);
      ctx.lineTo(x, y + 3);
      ctx.quadraticCurveTo(x, y, x + 3, y);
      ctx.closePath();
      ctx.fill();

      if (daysInMonth <= 31) {
        ctx.fillStyle = '#94a3b8'; ctx.font = '9px Noto Sans, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(String(i + 1), x + barW / 2, h - 4);
      }
    });
  }, [month, year, daysInMonth, txs]);

  // Build recap data
  const recapRows = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const dayTxs = DB.getTransactionsByDate(ds);
    if (dayTxs.length === 0) continue;
    const dayTotal = dayTxs.reduce((s, tx) => s + tx.total, 0);
    const dayItems = dayTxs.reduce((s, tx) => s + tx.items.reduce((s2, i) => s2 + i.quantity, 0), 0);
    recapRows.push({ date: `${String(d).padStart(2,'0')}/${String(month).padStart(2,'0')}/${year}`, count: dayTxs.length, total: dayTotal, items: dayItems });
  }

  const yearOptions = [];
  const cy = new Date().getFullYear();
  for (let y = cy - 2; y <= cy + 1; y++) yearOptions.push(y);

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <h2 className="font-bold text-[22px] text-text-main">Laporan Pendapatan &amp; Stok Bulanan</h2>
      </div>

      {/* Filters */}
      <div className="card p-4 flex gap-4 items-end mb-5">
        <div>
          <label className="block text-sm font-semibold mb-1">Pilih Bulan</label>
          <select value={month} onChange={e => setMonth(parseInt(e.target.value,10))}
            className="input-field w-[170px]">
            {MONTHS.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Pilih Tahun</label>
          <select value={year} onChange={e => setYear(parseInt(e.target.value,10))}
            className="input-field w-[130px]">
            {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <div className="card p-5">
          <div className="text-sm font-semibold text-text-muted mb-1.5">Total Uang Masuk Bulanan</div>
          <div className="text-[30px] font-bold text-primary">Rp {fmt(total)}</div>
        </div>
        <div className="card p-5">
          <div className="text-sm font-semibold text-text-muted mb-1.5">Total Transaksi</div>
          <div className="text-[30px] font-bold text-text-main">{count}</div>
        </div>
        <div className="card p-5">
          <div className="text-sm font-semibold text-text-muted mb-1.5">Rata-rata per Transaksi</div>
          <div className="text-[30px] font-bold text-text-main">Rp {fmt(avg)}</div>
        </div>
      </div>

      {/* Recap Table */}
      <div className="card p-5 mb-4">
        <h3 className="font-semibold text-[17px] mb-3">Rekap Bulanan</h3>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>Tanggal</th><th>Transaksi</th><th>Pendapatan</th><th>Item Terjual</th></tr></thead>
            <tbody>
              {recapRows.map((r, i) => (
                <tr key={i}><td>{r.date}</td><td>{r.count}</td><td>Rp {fmt(r.total)}</td><td>{r.items}</td></tr>
              ))}
              {recapRows.length === 0 && <tr><td colSpan={4} className="text-center text-slate-400 py-6">Tidak ada data untuk periode ini.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chart */}
      <div className="card p-5 mb-4">
        <h3 className="font-semibold text-[17px] mb-3">Grafik Tren Pendapatan Harian</h3>
        <canvas ref={canvasRef} height="200" className="w-full max-h-[220px] bg-slate-50 rounded-lg" />
      </div>

      {/* Stock Status */}
      <div className="card p-5">
        <h3 className="font-semibold text-[17px] mb-3">Status Stok Akhir Bulan</h3>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>Nama Barang</th><th>Sisa Stok</th><th>Status</th></tr></thead>
            <tbody>
              {products.map(p => {
                const b = stockBadge(p.stock);
                return <tr key={p.id}><td>{p.name}</td><td>{p.stock}</td><td><span className={`stock-badge ${b.cls}`}>{b.text}</span></td></tr>;
              })}
              {products.length === 0 && <tr><td colSpan={3} className="text-center text-slate-400 py-6">Tidak ada data stok.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
