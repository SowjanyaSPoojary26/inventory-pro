// src/pages/Suppliers.js
import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm]           = useState({ name: '', email: '', phone: '' });
  const [editId, setEditId]       = useState(null);
  const [editForm, setEditForm]   = useState({});
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [loading, setLoading]     = useState(false);

  const fetchAll = () => api.get('/suppliers').then(r => setSuppliers(r.data));
  useEffect(() => { fetchAll(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      await api.post('/suppliers', form);
      setSuccess('✅ Supplier added!');
      setForm({ name: '', email: '', phone: '' });
      setTimeout(() => setSuccess(''), 3000);
      fetchAll();
    } catch (err) { setError(err.response?.data?.message || 'Failed.'); }
    finally { setLoading(false); }
  };

  const startEdit = (s) => { setEditId(s.id); setEditForm({ name: s.name, email: s.email || '', phone: s.phone || '' }); };
  const saveEdit = async (id) => {
    try { await api.put(`/suppliers/${id}`, editForm); setEditId(null); fetchAll(); }
    catch { alert('Failed to update.'); }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this supplier?')) return;
    await api.delete(`/suppliers/${id}`); fetchAll();
  };

  return (
    <div className="slide-up">
      {/* Add Form */}
      <div className="section-box" style={{ borderLeft: '3px solid var(--green)' }}>
        <div className="section-box-header">
          <span className="section-box-title">🏭 Add New Supplier</span>
        </div>
        <div className="section-box-body">
          {error   && <div className="alert alert-error"   style={{ marginBottom: 16 }}>⚠️ {error}</div>}
          {success && <div className="alert alert-success" style={{ marginBottom: 16 }}>{success}</div>}
          <form onSubmit={handleAdd}>
            <div className="form-grid form-grid-3" style={{ marginBottom: 16 }}>
              <div className="form-group">
                <label className="form-label">Supplier Name *</label>
                <input className="form-input" placeholder="e.g. Apple India Distributor" required
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="form-input" placeholder="supplier@email.com"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" placeholder="9876543210"
                  value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><div className="spinner" /> Adding...</> : '+ Add Supplier'}
            </button>
          </form>
        </div>
      </div>

      {/* List */}
      <div className="section-box">
        <div className="section-box-header">
          <span className="section-box-title">🏭 All Suppliers</span>
          <span className="badge badge-green">{suppliers.length} suppliers</span>
        </div>
        {suppliers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🏭</div>
            <div className="empty-state-title">No suppliers yet</div>
            <div className="empty-state-text">Add your first supplier above</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map(s => (
                  <tr key={s.id} className={editId === s.id ? 'edit-row' : ''}>
                    {editId === s.id ? (
                      <>
                        <td><input className="edit-input" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} /></td>
                        <td><input className="edit-input" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} /></td>
                        <td><input className="edit-input" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} /></td>
                        <td>
                          <div className="td-actions">
                            <button className="btn btn-success btn-sm" onClick={() => saveEdit(s.id)}>Save</button>
                            <button className="btn btn-outline btn-sm" onClick={() => setEditId(null)}>Cancel</button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td style={{ fontWeight: 600 }}>{s.name}</td>
                        <td style={{ color: 'var(--text3)' }}>{s.email || '—'}</td>
                        <td style={{ color: 'var(--text3)' }}>{s.phone || '—'}</td>
                        <td>
                          <div className="td-actions">
                            <button className="btn btn-outline btn-sm" onClick={() => startEdit(s)}>✏️ Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>🗑️</button>
                          </div>
                        </td>
                      </>
                    )}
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
