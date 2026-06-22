export function fmt(num) {
  return Number(num).toLocaleString('id-ID');
}

export function escapeHtml(s) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(s));
  return d.innerHTML;
}

export function stockBadge(stock) {
  if (stock <= 0) return { cls: 'out', text: 'Habis' };
  if (stock <= 5) return { cls: 'low', text: 'Menipis' };
  return { cls: 'ok', text: 'Aman' };
}
