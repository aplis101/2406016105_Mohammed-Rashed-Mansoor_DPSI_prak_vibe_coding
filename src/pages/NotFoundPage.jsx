import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <h1 className="text-8xl font-extrabold text-slate-200 mb-2">404</h1>
      <p className="text-text-muted mb-6">Halaman tidak ditemukan.</p>
      <button onClick={() => navigate('/transaksi')} className="btn-primary">Kembali ke Transaksi</button>
    </div>
  );
}
