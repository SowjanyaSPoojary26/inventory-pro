// src/components/Sidebar.js
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/',          icon: '⬡',  label: 'Dashboard'  },
  { to: '/products',  icon: '📦', label: 'Products'    },
  { to: '/suppliers', icon: '🏭', label: 'Suppliers'   },
  { to: '/purchases', icon: '📥', label: 'Purchases'   },
  { to: '/sales',     icon: '📤', label: 'Sales'       },
  { to: '/report',    icon: '📊', label: 'Reports'     },
];

export default function Sidebar({ open, onClose, lowStockCount }) {
  const { user, logout, darkMode, toggleDark } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <div className={`sidebar-overlay ${open ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">📦</div>
          <div>
            <div className="logo-text">InventoryPro</div>
            <div className="logo-sub">Stock Manager</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          <div className="nav-section-label">Main Menu</div>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {item.to === '/products' && lowStockCount > 0 && (
                <span className="nav-badge">{lowStockCount}</span>
              )}
            </NavLink>
          ))}

          <div className="nav-section-label" style={{ marginTop: 12 }}>Preferences</div>

          {/* Dark Mode Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px' }}>
            <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="nav-icon">{darkMode ? '🌙' : '☀️'}</span>
              {darkMode ? 'Dark Mode' : 'Light Mode'}
            </span>
            <button className={`theme-toggle ${darkMode ? 'active' : ''}`} onClick={toggleDark}>
              <div className="toggle-thumb" />
            </button>
          </div>
        </nav>

        {/* User Footer */}
        <div className="sidebar-footer">
          <div className="user-card" onClick={handleLogout} title="Click to logout">
            <div className="user-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="user-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name}
              </div>
              <div className="user-role">Click to logout</div>
            </div>
            <span style={{ fontSize: 12, color: 'var(--text3)' }}>→</span>
          </div>
        </div>
      </aside>
    </>
  );
}
