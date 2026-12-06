import { Navigate, Route, Routes } from 'react-router-dom';
import PublicWebsite from './pages/PublicWebsite.jsx';
import Login from './pages/Login.jsx';
import AdminSeatMap from './pages/AdminSeatMap.jsx';
import AdminStudents from './pages/AdminStudents.jsx';
import AdminPayments from './pages/AdminPayments.jsx';
import AdminWebsiteManager from './pages/AdminWebsiteManager.jsx';
import AdminSettings from './pages/AdminSettings.jsx';

function Guard({ children }) {
  const token = localStorage.getItem('owner_token');
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public Self-Study Library Website */}
      <Route path="/" element={<PublicWebsite />} />
      <Route path="/login" element={<Login />} />

      {/* Owner Admin Panel */}
      <Route
        path="/admin"
        element={
          <Guard>
            <AdminSeatMap />
          </Guard>
        }
      />
      <Route
        path="/admin/students"
        element={
          <Guard>
            <AdminStudents />
          </Guard>
        }
      />
      <Route
        path="/admin/payments"
        element={
          <Guard>
            <AdminPayments />
          </Guard>
        }
      />
      <Route
        path="/admin/website"
        element={
          <Guard>
            <AdminWebsiteManager />
          </Guard>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <Guard>
            <AdminSettings />
          </Guard>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
