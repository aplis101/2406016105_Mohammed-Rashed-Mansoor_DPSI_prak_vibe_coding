import { useLocation, useNavigate } from 'react-router-dom';

const navItems = [
  { path: '/transaksi',      label: 'Transaksi',     icon: 'M7 18v-6a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v6M3 7l9-5 9 5M3 7v11a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7' },
  { path: '/stok',           label: 'Kelola Stok',   icon: 'M16.5 9.4 7.55 4.24a1 1 0 0 0-1.1 0L2 6.5M16.5 9.4 21 7.5M16.5 9.4V14.5M7.55 4.24 3 6.5M3 6.5v8.3a1 1 0 0 0 .55.9l5.45 2.73M3 6.5 7.55 9.4M11.5 21.18l5.45-2.73a1 1 0 0 0 .55-.9V9.4M13.5 14.5 9 12M13.5 10 9 7.5' },
  { path: '/laporan/harian', label: 'Laporan Harian', icon: 'M3 4h18M3 8h18M3 12h18M3 16h18M3 20h18' },
  { path: '/laporan/bulanan',label: 'Laporan Bulanan',icon: 'M23 6l-9.5 9.5-5-5L1 18' },
];

function NavIcon({ d }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={d} />
    </svg>
  );
}

export default function Sidebar({ collapsed, onToggle, onNavigate }) {
  const location = useLocation();
  const navigate = useNavigate();

  function handleNav(path) {
    onNavigate();
    navigate(path);
  }

  return (
    <aside className={`h-full bg-sidebar-bg text-white flex flex-col transition-all duration-250 ${collapsed ? 'w-[80px] min-w-[80px]' : 'w-[260px] min-w-[260px]'}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-[18px] py-5 border-b border-white/10 min-h-[64px] shrink-0">
        <span className={`font-extrabold text-xl tracking-wide whitespace-nowrap ${collapsed ? 'opacity-0 w-0' : ''}`}>
          Kasir Toko
        </span>
        <button onClick={onToggle} className="w-7 h-7 flex items-center justify-center rounded-md bg-white/10 text-white/60 hover:bg-white/20 hover:text-white transition shrink-0">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-250 ${collapsed ? 'rotate-180' : ''}`}>
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 flex flex-col gap-0.5 overflow-y-auto">
        {navItems.map(item => {
          const active = location.pathname === item.path;
          return (
            <button key={item.path}
              onClick={() => handleNav(item.path)}
              className={`flex items-center gap-3.5 px-5 py-3 w-full text-sm font-medium text-left whitespace-nowrap
                border-r-3 transition-all duration-150 border-r-transparent
                ${active ? 'bg-primary/15 text-primary-light border-r-primary' : 'text-white/60 hover:bg-white/10 hover:text-white/85'}`}>
              <NavIcon d={item.icon} />
              <span className={collapsed ? 'opacity-0 w-0 overflow-hidden' : ''}>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
