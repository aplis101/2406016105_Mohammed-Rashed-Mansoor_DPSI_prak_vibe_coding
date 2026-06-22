const PREFIX = 'kasirtoko_';

function get(key) {
  try { const r = localStorage.getItem(PREFIX + key); return r ? JSON.parse(r) : null; } catch { return null; }
}
function set(key, v) { localStorage.setItem(PREFIX + key, JSON.stringify(v)); }
function remove(key) { localStorage.removeItem(PREFIX + key); }

export const DB = {
  // Products
  getProducts() { return get('products') || []; },
  saveProduct(p) { const ps = this.getProducts(); ps.push(p); set('products', ps); },
  updateProduct(id, u) {
    const ps = this.getProducts();
    const i = ps.findIndex(x => x.id === id);
    if (i !== -1) { ps[i] = { ...ps[i], ...u }; set('products', ps); }
  },
  getProductById(id) { return this.getProducts().find(p => p.id === id) || null; },
  isProductNameTaken(name, excludeId) {
    return this.getProducts().some(p => p.name.toLowerCase() === name.trim().toLowerCase() && p.id !== excludeId);
  },

  // Transactions
  getTransactions() { return get('transactions') || []; },
  saveTransaction(tx) { const txs = this.getTransactions(); txs.push(tx); set('transactions', txs); },
  getTransactionsByDate(ds) { return this.getTransactions().filter(tx => tx.date.startsWith(ds)); },
  getTransactionsByMonth(m, y) {
    const p = `${y}-${String(m).padStart(2, '0')}`;
    return this.getTransactions().filter(tx => tx.date.startsWith(p));
  },

  // Auth
  getSession() { return get('session'); },
  setSession(u) { set('session', u); },
  clearSession() { remove('session'); },

  // Seed
  seed() {
    if (get('_seeded')) return;
    set('products', [
      { id:'p1', name:'Beras Putih 5kg',  price:65000,  stock:20 },
      { id:'p2', name:'Gula Pasir 1kg',   price:15000,  stock:35 },
      { id:'p3', name:'Minyak Goreng 1L', price:18000,  stock:25 },
      { id:'p4', name:'Telur Ayam 1kg',   price:28000,  stock:15 },
      { id:'p5', name:'Kopi Bubuk 200g',  price:12000,  stock:40 },
      { id:'p6', name:'Teh Celup 25ct',   price:8500,   stock:30 },
      { id:'p7', name:'Susu Kental Manis',price:11000,  stock:22 },
      { id:'p8', name:'Mie Instan',       price:3500,   stock:100 },
      { id:'p9', name:'Sabun Mandi',      price:4500,   stock:50 },
      { id:'p10',name:'Shampo Sachet',    price:2000,   stock:80 },
    ]);
    set('_seeded', true);
  },

  clearAll() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(PREFIX));
    keys.forEach(k => localStorage.removeItem(k));
  },
};
