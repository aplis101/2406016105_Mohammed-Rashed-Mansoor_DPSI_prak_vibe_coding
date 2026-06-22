import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../store/auth';
import { useNavigate } from 'react-router-dom';

export default function TopBar({ title, onHamburger }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    function handleClick(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return (
    <header className="flex items-center px-6 h-14 bg-white border-b border-border shadow-sm shrink-0">
      <button onClick={onHamburger} className="hidden max-md:block p-1 mr-3 text-text-main" aria-label="Buka menu">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>
      <h1 className="flex-1 font-bold text-lg text-text-main">{title}</h1>
      <div className="relative" ref={ref}>
        <button onClick={() => setOpen(!open)}
          className="flex items-center gap-2 pl-1 pr-2.5 py-1 border border-border rounded-lg hover:border-primary transition">
          <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs shrink-0">
            {user?.displayName?.charAt(0) || 'K'}
          </span>
          <span className="text-sm font-semibold max-sm:hidden">{user?.displayName || 'Kasir'}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`text-text-muted transition-transform ${open ? 'rotate-180' : ''}`}>
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
        {open && (
          <div className="absolute top-full right-0 mt-1.5 bg-white border border-border rounded-xl shadow-modal min-w-[180px] z-50 animate-fade-in">
            <div className="px-4 py-3">
              <div className="font-bold text-sm">{user?.displayName}</div>
              <div className="text-xs text-text-muted mt-0.5">Kasir</div>
            </div>
            <div className="h-px bg-border" />
            <button onClick={() => { setOpen(false); logout(); navigate('/login'); }}
              className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Keluar
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
