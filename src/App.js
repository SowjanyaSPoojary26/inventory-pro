// src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Suppliers from './pages/Suppliers';
import Purchases from './pages/Purchases';
import Sales from './pages/Sales';
import Report from './pages/Report';
import api from './services/api';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lowStockCount, setLowStockCount] = useState(0);

  useEffect(() => {
    api.get('/products/lowstock').then(r => setLowStockCount(r.data.length)).catch(() => {});
  }, []);

  return (
    <div className="app-layout">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        lowStockCount={lowStockCount}
      />
      <div className="main-content">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="page-body page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<PrivateRoute><AppLayout><Dashboard /></AppLayout></PrivateRoute>} />
          <Route path="/products"  element={<PrivateRoute><AppLayout><Products /></AppLayout></PrivateRoute>} />
          <Route path="/suppliers" element={<PrivateRoute><AppLayout><Suppliers /></AppLayout></PrivateRoute>} />
          <Route path="/purchases" element={<PrivateRoute><AppLayout><Purchases /></AppLayout></PrivateRoute>} />
          <Route path="/sales"     element={<PrivateRoute><AppLayout><Sales /></AppLayout></PrivateRoute>} />
          <Route path="/report"    element={<PrivateRoute><AppLayout><Report /></AppLayout></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
