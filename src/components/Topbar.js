// src/components/Topbar.js
import React from 'react';
import { useLocation } from 'react-router-dom';

const titles = {
  '/':          { title: 'Dashboard',  sub: 'Overview of your business' },
  '/products':  { title: 'Products',   sub: 'Manage your product catalog' },
  '/suppliers': { title: 'Suppliers',  sub: 'Manage your suppliers' },
  '/purchases': { title: 'Purchases',  sub: 'Track stock coming in' },
  '/sales':     { title: 'Sales',      sub: 'Track stock going out' },
  '/report':    { title: 'Reports',    sub: 'Analytics & profit insights' },
};

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const info = titles[pathname] || { title: 'InventoryPro', sub: '' };

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button
          className="btn btn-ghost btn-icon"
          onClick={onMenuClick}
          style={{ display: 'none' }}
          id="menu-btn"
          aria-label="Toggle menu"
        >
          ☰
        </button>
        <div className="topbar-left">
          <div className="topbar-title">{info.title}</div>
          <div className="topbar-sub">{info.sub}</div>
        </div>
      </div>
      <div className="topbar-right">
        <div style={{
          fontSize: 12,
          color: 'var(--text3)',
          background: 'var(--bg2)',
          padding: '6px 12px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', gap: 6
        }}>
          🕐 {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </div>
      </div>
    </header>
  );
}
