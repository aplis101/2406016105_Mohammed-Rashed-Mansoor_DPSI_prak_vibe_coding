import { useState, useEffect, useCallback } from 'react';
import { DB } from '../db';
import { fmt, stockBadge } from '../utils/helpers';

export default function StockPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', price: '', stock: '' });
  const [msg, setMsg] = useState(null);

  const refresh = useCallback(() => {
    setProducts(DB.getProducts());
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  function openModal() { setShowModal(true); setForm({ name: '', price: '', stock: '' }); setMsg(null); }
  function closeModal() { setShowModal(false); setMsg(null); }

  function handleSubmit(e) {
    e.preventDefault();
    const name = form.name.trim();
    const price = parseInt(form.price, 10);
    const stock = parseInt(form.stock, 10);

    if (!name) { setMsg({ type: 'error', text: 'Nama barang wajib diisi.' }); return; }
    if (/<script[\s>]/i.test(name)) { setMsg({ type: 'error', text: 'Nama mengandung karakter tidak valid.' }); return; }
    if (DB.isProductNameTaken(name)) { setMsg({ type: 'error', text: 'Nama barang sudah terdaftar. Gunakan nama lain.' }); return; }
    if (isNaN(price) || price < 0) { setMsg({ type: 'error', text: 'Harga jual tidak boleh bernilai negatif atau kurang dari Rp 0.' }); return; }
    if (isNaN(stock) || stock < 0) { setMsg({ type: 'error', text: 'Kuantitas stok tidak boleh negatif.' }); return; }

    DB.saveProduct({ id: 'p' + Date.now(), name, price, stock });
    setMsg({ type: 'success', text: `Barang "${name}" berhasil ditambahkan!` });
    setTimeout(closeModal, 1200);
    refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <h2 className="font-bold text-[22px] text-text-main">Manajemen Stok Barang</h2>
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              className="input-field pl-9 w-[200px]" placeholder="Cari barang..." />
          </div>
          <button onClick={openModal} className="btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            Tambah Barang Baru
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="data-table">
          <thead>
            <tr><th>ID</th><th>Nama Barang</th><th className="max-md:hidden">Harga Jual</th><th className="max-md:hidden">Stok Aktual</th><th>Status</th></tr>
          </thead>
          <tbody>
            {filtered.map(p => {
              const b = stockBadge(p.stock);
              return (
                <tr key={p.id}>
                  <td className="text-text-muted text-xs">{p.id}</td>
                  <td>{p.name}</td>
                  <td className="max-md:hidden">Rp {fmt(p.price)}</td>
                  <td className="max-md:hidden">{p.stock}</td>
                  <td><span className={`stock-badge ${b.cls}`}>{b.text}</span></td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="text-center text-slate-400 py-6">Belum ada barang terdaftar.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Product Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-backdrop" onClick={closeModal} />
          <div className="modal-box">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h3 className="font-semibold text-[17px]">Tambah Produk Baru</h3>
              <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center rounded-md text-text-muted hover:bg-slate-100 transition">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Nama Barang <span className="text-red-500">*</span></label>
                  <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="input-field" placeholder="Masukkan nama barang" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Harga Jual (Rp) <span className="text-red-500">*</span></label>
                  <input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                    className="input-field" placeholder="0" min="0" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Kuantitas Stok Awal <span className="text-red-500">*</span></label>
                  <input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                    className="input-field" placeholder="0" min="0" required />
                </div>
                {msg && (
                  <div className={`px-3.5 py-2.5 rounded-lg text-sm font-medium ${msg.type === 'success' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
                    {msg.text}
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-2.5 px-5 py-3.5 border-t border-border">
                <button type="button" onClick={closeModal} className="btn-secondary">Batal</button>
                <button type="submit" className="btn-primary">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
