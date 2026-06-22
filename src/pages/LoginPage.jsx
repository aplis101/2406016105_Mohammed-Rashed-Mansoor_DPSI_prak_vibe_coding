import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';

export default function LoginPage() {
  const { login, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (isLoggedIn) { navigate('/transaksi', { replace: true }); return null; }

  function handleSubmit(e) {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Username dan password wajib diisi.');
      return;
    }
    if (login(username.trim(), password)) {
      navigate('/transaksi', { replace: true });
    } else {
      setError('Username atau password salah.');
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="bg-white rounded-xl px-9 py-10 w-[400px] max-w-[92vw] shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">Kasir Toko</h1>
          <p className="text-sm text-text-muted mt-1.5">Point of Sale &mdash; Web Based</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-text-main mb-1.5">Username</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)}
              className="input-field" placeholder="Masukkan username" autoComplete="username" />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-text-main mb-1.5">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="input-field" placeholder="Masukkan password" autoComplete="current-password" />
          </div>
          {error && <p className="text-red-500 text-sm text-center mb-3">{error}</p>}
          <button type="submit" className="btn-primary w-full">Masuk</button>
        </form>
        <p className="text-center text-xs text-text-muted mt-5">
          Demo: username <strong>kasir</strong>, password <strong>12345</strong>
        </p>
      </div>
    </div>
  );
}
