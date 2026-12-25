import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UserManagement from './pages/UserManagement';
import MasterDataManagement from './pages/MasterDataManagement';
import BroadcastNotifications from './pages/BroadcastNotifications';
import AppSettings from './pages/AppSettings';
import VerificationRequests from './pages/VerificationRequests';
import { useSelector } from 'react-redux';
import type { RootState } from './store';
import './index.css';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        >
          <Route path="users" element={<UserManagement />} />
          <Route path="masters" element={<MasterDataManagement />} />
          <Route path="broadcast" element={<BroadcastNotifications />} />
          <Route path="app-settings" element={<AppSettings />} />
          <Route path="verifications" element={<VerificationRequests />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
