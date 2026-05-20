// src/pages/Dashboard.js
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const fmt = (n) => `₹${parseFloat(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export default function Dashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [report, setReport]     = useState({});
  const [sales, setSales]       = useState([]);

  useEffect(() => {
    api.get('/products').then(r => setProducts(r.data)).catch(() => {});
    api.get('/products/lowstock').then(r => setLowStock(r.data)).catch(() => {});
    api.get('/sales/report').then(r => setReport(r.data)).catch(() => {});
    api.get('/sales').then(r => setSales(r.data)).catch(() => {});
  }, []);

  const stats = [
    { label: 'Total Products',  value: products.length,                          icon: '📦', color: 'var(--primary)', bg: 'var(--primary-lt)',  accent: 'var(--primary)' },
    { label: 'Low Stock Alert', value: lowStock.length,                          icon: '⚠️', color: 'var(--red)',     bg: 'var(--red-lt)',      accent: 'var(--red)' },
    { label: 'Total Revenue',   value: fmt(report.total_revenue),                icon: '💰', color: 'var(--green)',   bg: 'var(--green-lt)',    accent: 'var(--green)' },
    { label: 'Total Profit',    value: fmt(report.total_profit),                 icon: '📈', color: 'var(--blue)',    bg: 'var(--blue-lt)',     accent: 'var(--blue)' },
    { label: 'Total Sales',     value: report.total_sales || 0,                  icon: '🛒', color: 'var(--purple)',  bg: 'var(--purple-lt)',   accent: 'var(--purple)' },
    { label: 'Total Cost',      value: fmt(report.total_cost),                   icon: '🧾', color: 'var(--amber)',   bg: 'var(--amber-lt)',    accent: 'var(--amber)' },
  ];

  const statusBadge = (s) => {
    const map = { Paid: 'badge-green', Pending: 'badge-amber', Overdue: 'badge-red' };
    return <span className={`badge ${map[s] || 'badge-gray'}`}>{s}</span>;
  };

  return (
    <div className="slide-up">
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]}! 👋</h1>
          <p>Here's what's happening in your store today</p>
        </div>
        <div className="page-header-right">
          <Link to="/purchases" className="btn btn-outline">📥 Stock IN</Link>
          <Link to="/sales" className="btn btn-primary">📤 Record Sale</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="stat-grid">
        {stats.map(s => (
          <div key={s.label} className="stat-card" style={{ '--accent-color': s.accent }}>
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="low-stock-banner">
          <div className="low-stock-banner-header">
            <span style={{ fontSize: 18 }}>🚨</span>
            <span className="low-stock-banner-title">Low Stock Alert — {lowStock.length} item{lowStock.length > 1 ? 's' : ''} need restocking!</span>
          </div>
          <div className="low-stock-grid">
            {lowStock.map(p => (
              <div key={p.id} className="low-stock-chip">
                <span className="low-stock-chip-name">{p.name}</span>
                <span className="low-stock-chip-count">Stock: {p.stock} / Min: {p.min_stock}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Sales */}
      <div className="section-box">
        <div className="section-box-header">
          <span className="section-box-title">🛒 Recent Sales</span>
          <Link to="/sales" className="btn btn-ghost btn-sm">View all →</Link>
        </div>
        {sales.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🛒</div>
            <div className="empty-state-title">No sales yet</div>
            <div className="empty-state-text">
              <Link to="/sales" style={{ color: 'var(--primary)' }}>Record your first sale</Link>
            </div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Amount</th>
                  <th>Profit</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {sales.slice(0, 6).map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>{s.product_name}</td>
                    <td><span className="badge badge-blue">{s.quantity}</span></td>
                    <td style={{ fontWeight: 600 }}>₹{(s.quantity * parseFloat(s.selling_price)).toLocaleString('en-IN')}</td>
                    <td style={{ color: 'var(--green)', fontWeight: 600 }}>+₹{parseFloat(s.profit).toLocaleString('en-IN')}</td>
                    <td style={{ color: 'var(--text3)' }}>{new Date(s.sale_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
