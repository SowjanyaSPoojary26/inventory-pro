// src/pages/Purchases.js
import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts]   = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({ product_id: '', supplier_id: '', quantity: '', price: '', purchase_date: '' });
  const [editId, setEditId]     = useState(null);
  const [editForm, setEditForm] = useState({});
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAll = () => {
    api.get('/purchases').then(r => setPurchases(r.data));
    api.get('/products').then(r => setProducts(r.data));
    api.get('/suppliers').then(r => setSuppliers(r.data));
  };
  useEffect(() => { fetchAll(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      await api.post('/purchases', form);
      setSuccess('✅ Stock IN recorded! Product stock updated.');
      setForm({ product_id: '', supplier_id: '', quantity: '', price: '', purchase_date: '' });
      setTimeout(() => setSuccess(''), 4000);
      fetchAll();
    } catch (err) { setError(err.response?.data?.message || 'Failed.'); }
    finally { setLoading(false); }
  };

  const startEdit = (p) => { setEditId(p.id); setEditForm({ quantity: p.quantity, price: p.price, purchase_date: p.purchase_date?.split('T')[0] || '', supplier_id: p.supplier_id || '' }); };
  const saveEdit = async (id) => {
    try { await api.put(`/purchases/${id}`, editForm); setEditId(null); fetchAll(); }
    catch { alert('Failed to update.'); }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this purchase? Stock will decrease back!')) return;
    try { await api.delete(`/purchases/${id}`); fetchAll(); }
    catch (err) { alert(err.response?.data?.message || 'Failed.'); }
  };

  const totalSpent = purchases.reduce((s, p) => s + p.quantity * parseFloat(p.price), 0);

  return (
    <div className="slide-up">
      {/* Summary */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>
        <div className="stat-card" style={{ '--accent-color': 'var(--blue)' }}>
          <div className="stat-icon" style={{ background: 'var(--blue-lt)', color: 'var(--blue)' }}>📥</div>
          <div><div className="stat-label">Total Purchases</div><div className="stat-value" style={{ color: 'var(--blue)' }}>{purchases.length}</div></div>
        </div>
        <div className="stat-card" style={{ '--accent-color': 'var(--amber)' }}>
          <div className="stat-icon" style={{ background: 'var(--amber-lt)', color: 'var(--amber)' }}>💸</div>
          <div><div className="stat-label">Total Spent</div><div className="stat-value" style={{ color: 'var(--amber)', fontSize: 18 }}>₹{totalSpent.toLocaleString('en-IN')}</div></div>
        </div>
        <div className="stat-card" style={{ '--accent-color': 'var(--green)' }}>
          <div className="stat-icon" style={{ background: 'var(--green-lt)', color: 'var(--green)' }}>📦</div>
          <div><div className="stat-label">Products Stocked</div><div className="stat-value" style={{ color: 'var(--green)' }}>{products.length}</div></div>
        </div>
      </div>

      {/* Form */}
      <div className="section-box" style={{ borderLeft: '3px solid var(--blue)' }}>
        <div className="section-box-header">
          <span className="section-box-title">📥 Record Stock IN</span>
          <span style={{ fontSize: 12, color: 'var(--text3)' }}>Stock increases automatically</span>
        </div>
        <div className="section-box-body">
          {error   && <div className="alert alert-error"   style={{ marginBottom: 16 }}>⚠️ {error}</div>}
          {success && <div className="alert alert-success" style={{ marginBottom: 16 }}>{success}</div>}
          <form onSubmit={handleAdd}>
            <div className="form-grid form-grid-3" style={{ marginBottom: 16 }}>
              <div className="form-group">
                <label className="form-label">Product *</label>
                <select className="form-select" required value={form.product_id} onChange={e => setForm({ ...form, product_id: e.target.value })}>
                  <option value="">Select product</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Supplier</label>
                <select className="form-select" value={form.supplier_id} onChange={e => setForm({ ...form, supplier_id: e.target.value })}>
                  <option value="">Select supplier</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Quantity *</label>
                <input type="number" className="form-input" placeholder="e.g. 10" required min="1"
                  value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Purchase Price ₹ *</label>
                <input type="number" className="form-input" placeholder="e.g. 60000" required step="0.01"
                  value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Purchase Date *</label>
                <input type="date" className="form-input" required
                  value={form.purchase_date} onChange={e => setForm({ ...form, purchase_date: e.target.value })} />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
                  {loading ? <><div className="spinner" /> Saving...</> : '📥 Record Purchase'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* History */}
      <div className="section-box">
        <div className="section-box-header">
          <span className="section-box-title">📋 Purchase History</span>
          <span className="badge badge-blue">{purchases.length} records</span>
        </div>
        {purchases.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📥</div>
            <div className="empty-state-title">No purchases yet</div>
            <div className="empty-state-text">Record your first stock purchase above</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Supplier</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map(p => (
                  <tr key={p.id} className={editId === p.id ? 'edit-row' : ''}>
                    {editId === p.id ? (
                      <>
                        <td style={{ fontWeight: 600 }}>{p.product_name}</td>
                        <td>
                          <select className="edit-input" value={editForm.supplier_id} onChange={e => setEditForm({ ...editForm, supplier_id: e.target.value })}>
                            <option value="">None</option>
                            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                          </select>
                        </td>
                        <td><input type="number" className="edit-input" value={editForm.quantity} onChange={e => setEditForm({ ...editForm, quantity: e.target.value })} style={{ width: 70 }} /></td>
                        <td><input type="number" step="0.01" className="edit-input" value={editForm.price} onChange={e => setEditForm({ ...editForm, price: e.target.value })} style={{ width: 100 }} /></td>
                        <td>—</td>
                        <td><input type="date" className="edit-input" value={editForm.purchase_date} onChange={e => setEditForm({ ...editForm, purchase_date: e.target.value })} /></td>
                        <td>
                          <div className="td-actions">
                            <button className="btn btn-success btn-sm" onClick={() => saveEdit(p.id)}>Save</button>
                            <button className="btn btn-outline btn-sm" onClick={() => setEditId(null)}>Cancel</button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td style={{ fontWeight: 600 }}>{p.product_name}</td>
                        <td><span className="badge badge-gray">{p.supplier_name || '—'}</span></td>
                        <td><span className="badge badge-blue">{p.quantity}</span></td>
                        <td>₹{parseFloat(p.price).toLocaleString('en-IN')}</td>
                        <td style={{ fontWeight: 600, color: 'var(--amber)' }}>₹{(p.quantity * parseFloat(p.price)).toLocaleString('en-IN')}</td>
                        <td style={{ color: 'var(--text3)' }}>{new Date(p.purchase_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                        <td>
                          <div className="td-actions">
                            <button className="btn btn-outline btn-sm" onClick={() => startEdit(p)}>✏️ Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>🗑️</button>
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
