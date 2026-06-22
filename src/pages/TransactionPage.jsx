import { useState, useEffect, useCallback } from 'react';
import { DB } from '../db';
import { fmt, stockBadge } from '../utils/helpers';

export default function TransactionPage() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [paid, setPaid] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const refreshProducts = useCallback(() => {
    setProducts(DB.getProducts());
  }, []);

  useEffect(() => { refreshProducts(); }, [refreshProducts]);

  useEffect(() => {
    function handleKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        e.preventDefault(); document.getElementById('productSearchInput')?.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault(); if (cart.length > 0) setShowPaymentModal(true);
      }
      if (e.key === 'Enter' && showPaymentModal) {
        e.preventDefault(); handleCheckout();
      }
      if (e.key === 'Enter' && showClearModal) {
        e.preventDefault(); handleClearCart();
      }
      if (e.key === 'F2') {
        e.preventDefault(); document.getElementById('productSearchInput')?.focus();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [cart, showPaymentModal, showClearModal]);

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  // Cart operations
  function addToCart(id) {
    const p = DB.getProductById(id);
    if (!p || p.stock <= 0) return;
    setCart(prev => {
      const ex = prev.find(i => i.productId === id);
      if (ex) {
        if (ex.quantity >= p.stock) return prev;
        return prev.map(i => i.productId === id ? { ...i, quantity: i.quantity + 1, subtotal: (i.quantity + 1) * i.price } : i);
      }
      return [...prev, { productId: p.id, name: p.name, price: p.price, quantity: 1, subtotal: p.price }];
    });
  }

  function updateQty(id, delta) {
    setCart(prev => {
      const idx = prev.findIndex(i => i.productId === id);
      if (idx === -1) return prev;
      const item = prev[idx];
      const nq = item.quantity + delta;
      if (nq < 1) return prev.filter(i => i.productId !== id);
      const p = DB.getProductById(id);
      if (p && nq > p.stock) return prev;
      const next = [...prev];
      next[idx] = { ...item, quantity: nq, subtotal: nq * item.price };
      return next;
    });
  }

  const total = cart.reduce((s, i) => s + i.subtotal, 0);
  const change = (parseInt(paid, 10) || 0) - total;

  function handleCheckout() {
    if (cart.length === 0) return;
    const payAmount = parseInt(paid, 10) || 0;
    if (payAmount < total) { alert(`Jumlah bayar kurang. Total: Rp ${fmt(total)}, Bayar: Rp ${fmt(payAmount)}`); return; }
    setLoading(true);

    setTimeout(() => {
      // Deduct stock
      for (const item of cart) {
        const p = DB.getProductById(item.productId);
        if (p) DB.updateProduct(p.id, { stock: p.stock - item.quantity });
      }
      // Save transaction
      const tx = {
        id: 'TX-' + Date.now(), date: new Date().toISOString(),
        total, paid: payAmount, change: payAmount - total,
        items: cart.map(i => ({ productId: i.productId, productName: i.name, price: i.price, quantity: i.quantity, subtotal: i.subtotal })),
      };
      DB.saveTransaction(tx);
      printReceipt(tx);
      setCart([]); setPaid(''); setShowPaymentModal(false); setLoading(false);
      refreshProducts();
    }, 300);
  }

  function handleClearCart() {
    setCart([]); setShowClearModal(false);
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-5 h-[calc(100vh-104px)]">
      {/* Products */}
      <div className="card p-5 flex flex-col">
        <h3 className="font-semibold text-[17px] text-text-main mb-3">Daftar Produk</h3>
        <div className="relative mb-3">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input id="productSearchInput" type="text" value={search} onChange={e => setSearch(e.target.value)}
            className="input-field pl-10" placeholder="Cari produk (F2 / Ctrl+C)..." />
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(155px,1fr))] gap-3.5 overflow-y-auto flex-1 content-start">
          {filtered.map(p => {
            const oos = p.stock <= 0;
            return (
              <div key={p.id} className={`card border border-border overflow-hidden ${oos ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-primary hover:shadow-md hover:-translate-y-0.5'} transition-all`}>
                <div className="h-[68px] bg-slate-100 flex items-center justify-center text-2xl font-bold text-slate-400">
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <div className="p-3 pb-1.5">
                  <div className="font-semibold text-sm text-text-main truncate">{p.name}</div>
                  <div className="font-bold text-[17px] text-primary mt-0.5">Rp {fmt(p.price)}</div>
                  <div className={`text-xs mt-0.5 ${oos ? 'text-red-500 font-semibold' : 'text-text-muted'}`}>Stok: {p.stock}</div>
                </div>
                <div className="px-3 pb-2.5">
                  <button onClick={() => addToCart(p.id)} disabled={oos}
                    className="w-full py-1.5 px-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5
                      bg-primary text-white hover:bg-primary-hover disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                    {oos ? 'Stok Habis' : 'Tambah ke Keranjang'}
                  </button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="col-span-full flex flex-col items-center py-12 text-slate-400">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /><line x1="8" y1="11" x2="14" y2="11" />
              </svg>
              <p className="mt-3 text-sm text-center max-w-xs">Produk tidak ditemukan. Pastikan ejaan nama barang sudah benar atau daftarkan produk baru di menu Kelola Stok.</p>
            </div>
          )}
        </div>
      </div>

      {/* Cart */}
      <div className="card p-4 flex flex-col shadow-panel">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-[17px] text-text-main">Keranjang Belanja</h3>
          {cart.length > 0 && (
            <button onClick={() => setShowClearModal(true)}
              className="btn-sm text-red-500 border border-red-200 hover:bg-red-50 rounded-md flex items-center gap-1.5 transition">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              Kosongkan
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto mb-2">
          {cart.length === 0 ? (
            <p className="text-slate-400 text-center py-9 text-sm">Belum ada item. Pilih produk dari daftar.</p>
          ) : (
            cart.map(item => (
              <div key={item.productId} className="flex items-center gap-2 py-2.5 border-b border-slate-100">
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{item.name}</div>
                  <div className="text-xs text-text-muted">Rp {fmt(item.price)}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateQty(item.productId, -1)}
                    className="w-7 h-7 flex items-center justify-center border border-border rounded text-sm font-semibold hover:border-primary hover:text-primary transition bg-white">
                    &minus;
                  </button>
                  <span className="w-6 text-center font-semibold text-sm">{item.quantity}</span>
                  <button onClick={() => updateQty(item.productId, 1)}
                    className="w-7 h-7 flex items-center justify-center border border-border rounded text-sm font-semibold hover:border-primary hover:text-primary transition bg-white">
                    +
                  </button>
                </div>
                <div className="font-bold text-sm text-primary min-w-[68px] text-right">Rp {fmt(item.subtotal)}</div>
              </div>
            ))
          )}
        </div>

        <div className="border-t-2 border-text-main pt-3 space-y-3">
          <div className="flex justify-between items-center font-bold">
            <span className="text-sm">Total Belanja</span>
            <span className="text-primary text-xl">Rp {fmt(total)}</span>
          </div>
          {cart.length > 0 && (
            <>
              <div>
                <label className="text-xs font-semibold block mb-1">Jumlah Bayar</label>
                <input type="number" value={paid} onChange={e => setPaid(e.target.value)} min="0"
                  className="input-field text-base font-bold" placeholder="0" />
              </div>
              <div className="flex justify-between items-center text-sm font-semibold">
                <span>Kembalian</span>
                <span className={`text-lg ${change >= 0 ? 'text-primary' : 'text-red-500'}`}>
                  {change >= 0 ? `Rp ${fmt(change)}` : `(Rp ${fmt(Math.abs(change))})`}
                </span>
              </div>
            </>
          )}
          <button onClick={() => setShowPaymentModal(true)} disabled={cart.length === 0}
            className="btn-primary w-full">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
            Bayar &amp; Cetak Struk
          </button>
        </div>
      </div>

      {/* Payment Confirmation Modal */}
      {showPaymentModal && (
        <div className="modal-overlay">
          <div className="modal-backdrop" onClick={() => setShowPaymentModal(false)} />
          <div className="modal-box w-[400px]">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-semibold text-[17px]">Konfirmasi Pembayaran</h3>
            </div>
            <div className="p-5 space-y-2">
              <div className="flex justify-between py-1.5"><span>Total Belanja</span><span className="font-bold">Rp {fmt(total)}</span></div>
              <div className="flex justify-between py-1.5"><span>Jumlah Bayar</span><span className="font-bold">Rp {fmt(parseInt(paid,10)||0)}</span></div>
              <div className="h-px bg-border my-1" />
              <div className="flex justify-between py-2"><span className="font-semibold">Kembalian</span><span className="font-bold text-primary text-lg">Rp {fmt(change)}</span></div>
            </div>
            <div className="flex justify-end gap-2.5 px-5 py-3.5 border-t border-border">
              <button onClick={() => setShowPaymentModal(false)} className="btn-secondary">Batal</button>
              <button onClick={handleCheckout} className={`btn-primary ${loading ? 'spinner' : ''}`} disabled={loading}>
                {loading ? 'Memproses' : 'Cetak & Selesaikan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Cart Confirmation Modal */}
      {showClearModal && (
        <div className="modal-overlay">
          <div className="modal-backdrop" onClick={() => setShowClearModal(false)} />
          <div className="modal-box w-[380px]">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="font-semibold text-[17px]">Kosongkan Keranjang</h3>
            </div>
            <div className="p-5"><p className="text-sm">Apakah Anda yakin ingin menghapus seluruh isi keranjang belanja saat ini?</p></div>
            <div className="flex justify-end gap-2.5 px-5 py-3.5 border-t border-border">
              <button onClick={() => setShowClearModal(false)} className="btn-secondary">Batal</button>
              <button onClick={handleClearCart} className="btn-danger">Ya, Kosongkan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Print utility
function printReceipt(tx) {
  const now = new Date();
  const ds = now.toLocaleDateString('id-ID', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  const ts = now.toLocaleTimeString('id-ID');
  const itemsHtml = tx.items.map(i =>
    `<tr><td style="text-align:left;">${i.productName}</td><td style="text-align:center;">${i.quantity}</td><td style="text-align:right;">${fmt(i.price)}</td><td style="text-align:right;">${fmt(i.subtotal)}</td></tr>`
  ).join('');

  const w = window.open('', '', 'width=400,height=600');
  w.document.write(`
    <html><head><style>
      body { font-family: 'Courier New', monospace; font-size: 12px; padding: 10px; width: 80mm; }
      h2 { text-align:center; margin:0; font-size:18px; }
      hr { border-top:1px dashed #000; }
      table { width:100%; border-collapse:collapse; font-size:12px; }
      th, td { padding:2px 4px; }
      .center { text-align:center; }
      .right { text-align:right; }
      .bold { font-weight:bold; }
    </style></head><body>
      <h2>TOKO ANDA</h2>
      <p class="center" style="font-size:12px;margin:4px 0;">Jl. Contoh No. 123, Kota</p>
      <hr>
      <table><thead><tr><th style="text-align:left;">Item</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Harga</th><th style="text-align:right;">Subtotal</th></tr></thead>
      <tbody>${itemsHtml}</tbody></table>
      <hr>
      <div class="right" style="font-size:13px;">
        <div>Total: <span class="bold">${fmt(tx.total)}</span></div>
        <div>Bayar: ${fmt(tx.paid)}</div>
        <div>Kembali: ${fmt(tx.change)}</div>
      </div>
      <hr>
      <p class="center" style="font-size:11px;margin-top:8px;">Terima kasih telah berbelanja!</p>
      <p class="center" style="font-size:10px;">${ds} ${ts}</p>
    </body></html>
  `);
  w.document.close();
  w.print();
}
