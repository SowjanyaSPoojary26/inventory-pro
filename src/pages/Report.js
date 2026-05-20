// src/pages/Report.js
import React, { useEffect, useState } from 'react';
import api from '../services/api';

const fmt = (n) => `₹${parseFloat(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export default function Report() {
  const [report, setReport]     = useState({});
  const [lowStock, setLowStock] = useState([]);
  const [sales, setSales]       = useState([]);

  useEffect(() => {
    api.get('/sales/report').then(r => setReport(r.data)).catch(() => {});
    api.get('/products/lowstock').then(r => setLowStock(r.data)).catch(() => {});
    api.get('/sales').then(r => setSales(r.data)).catch(() => {});
  }, []);

  const revenue = parseFloat(report.total_revenue || 0);
  const cost    = parseFloat(report.total_cost    || 0);
  const profit  = parseFloat(report.total_profit  || 0);
  const margin  = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : 0;

  const stats = [
    { label: 'Total Revenue',  value: fmt(revenue), color: 'var(--blue)',   bg: 'var(--blue-lt)',   icon: '💰', accent: 'var(--blue)'   },
    { label: 'Total Cost',     value: fmt(cost),    color: 'var(--amber)',  bg: 'var(--amber-lt)',  icon: '🧾', accent: 'var(--amber)'  },
    { label: 'Total Profit',   value: fmt(profit),  color: 'var(--green)',  bg: 'var(--green-lt)',  icon: '📈', accent: 'var(--green)'  },
    { label: 'Profit Margin',  value: `${margin}%`, color: 'var(--purple)', bg: 'var(--purple-lt)', icon: '🎯', accent: 'var(--purple)' },
  ];

  return (
    <div className="slide-up">
      {/* Stat Cards */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginBottom: 28 }}>
        {stats.map(s => (
          <div key={s.label} className="stat-card" style={{ '--accent-color': s.accent }}>
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ color: s.color, fontSize: 20 }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Breakdown Bar */}
      {revenue > 0 && (
        <div className="section-box" style={{ marginBottom: 24 }}>
          <div className="section-box-header">
            <span className="section-box-title">📊 Revenue Breakdown</span>
            <span className="badge badge-green">Profit Margin: {margin}%</span>
          </div>
          <div className="profit-bar-wrap">
            <div className="profit-bar-labels">
              <span>Cost ({((cost/revenue)*100).toFixed(1)}%)</span>
              <span>Profit ({margin}%)</span>
            </div>
            <div className="profit-bar">
              <div className="profit-bar-cost"   style={{ width: `${(cost/revenue)*100}%` }} />
              <div className="profit-bar-profit" style={{ width: `${(profit/revenue)*100}%` }} />
            </div>
            <div className="profit-bar-legend">
              <div className="legend-item">
                <div className="legend-dot" style={{ background: 'var(--amber)' }} />
                <span>Cost — {fmt(cost)}</span>
              </div>
              <div className="legend-item">
                <div className="legend-dot" style={{ background: 'var(--green)' }} />
                <span>Profit — {fmt(profit)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Low Stock */}
      {lowStock.length > 0 && (
        <div className="section-box" style={{ marginBottom: 24, borderLeft: '3px solid var(--red)' }}>
          <div className="section-box-header">
            <span className="section-box-title">⚠️ Low Stock Report</span>
            <span className="badge badge-red">{lowStock.length} items</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Current Stock</th>
                  <th>Min Required</th>
                  <th>Shortage</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td><span className="badge badge-red">{p.stock}</span></td>
                    <td>{p.min_stock}</td>
                    <td style={{ color: 'var(--red)', fontWeight: 600 }}>{p.min_stock - p.stock} units needed</td>
                    <td><span className="badge badge-red">⚠️ Low Stock</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Sales */}
      <div className="section-box">
        <div className="section-box-header">
          <span className="section-box-title">🧾 All Transactions</span>
          <span className="badge badge-blue">{sales.length} sales</span>
        </div>
        {sales.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📊</div>
            <div className="empty-state-title">No sales data yet</div>
            <div className="empty-state-text">Record some sales to see analytics here</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Revenue</th>
                  <th>Profit</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s, i) => (
                  <tr key={s.id}>
                    <td style={{ color: 'var(--text3)' }}>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{s.product_name}</td>
                    <td><span className="badge badge-blue">{s.quantity}</span></td>
                    <td style={{ fontWeight: 600 }}>₹{(s.quantity * parseFloat(s.selling_price)).toLocaleString('en-IN')}</td>
                    <td><span className="badge badge-green">+₹{parseFloat(s.profit).toLocaleString('en-IN')}</span></td>
                    <td style={{ color: 'var(--text3)' }}>{new Date(s.sale_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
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
