import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './store/auth';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import TransactionPage from './pages/TransactionPage';
import StockPage from './pages/StockPage';
import DailyReportPage from './pages/DailyReportPage';
import MonthlyReportPage from './pages/MonthlyReportPage';
import NotFoundPage from './pages/NotFoundPage';

function Redirector() {
  const { isLoggedIn } = useAuth();
  return <Navigate to={isLoggedIn ? '/transaksi' : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/redirector" element={<Redirector />} />
      <Route path="/" element={<Redirector />} />

      {/* Authenticated routes */}
      <Route path="/transaksi" element={<ProtectedRoute><Layout><TransactionPage /></Layout></ProtectedRoute>} />
      <Route path="/stok" element={<ProtectedRoute><Layout><StockPage /></Layout></ProtectedRoute>} />
      <Route path="/laporan/harian" element={<ProtectedRoute><Layout><DailyReportPage /></Layout></ProtectedRoute>} />
      <Route path="/laporan/bulanan" element={<ProtectedRoute><Layout><MonthlyReportPage /></Layout></ProtectedRoute>} />

      {/* 404 */}
      <Route path="*" element={
        <ProtectedRoute>
          <Layout><NotFoundPage /></Layout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}
