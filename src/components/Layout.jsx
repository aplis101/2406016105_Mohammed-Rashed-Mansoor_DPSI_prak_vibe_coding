import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

const titles = {
  '/transaksi': 'Transaksi',
  '/stok': 'Kelola Stok',
  '/laporan/harian': 'Laporan Harian',
  '/laporan/bulanan': 'Laporan Bulanan',
};

export default function Layout({ children }) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  function isMobile() { return window.innerWidth < 768; }

  function toggleSidebar() {
    if (isMobile()) setMobileOpen(v => !v);
    else setCollapsed(v => !v);
  }

  function closeMobile() { setMobileOpen(false); }

  const title = titles[location.pathname] || '';

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar — mobile overlay or fixed inline */}
      <div className={`
        ${isMobile()
          ? `fixed inset-y-0 left-0 z-50 transform transition-transform duration-250 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`
          : 'relative h-full'}
      `}>
        <Sidebar collapsed={collapsed} onToggle={toggleSidebar} onNavigate={closeMobile} />
      </div>
      {/* Mobile backdrop */}
      {mobileOpen && isMobile() && (
        <div className="fixed inset-0 bg-black/40 z-40" onClick={closeMobile} />
      )}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title={title} onHamburger={toggleSidebar} />
        <main className="flex-1 overflow-y-auto p-6 bg-bg-app">
          {children}
        </main>
      </div>
    </div>
  );
}
