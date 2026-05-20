// src/pages/Sales.js
import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function Sales() {
  const [sales, setSales]       = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ product_id: '', quantity: '', selling_price: '', sale_date: '' });
  const [editId, setEditId]     = useState(null);
  const [editForm, setEditForm] = useState({});
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedProduct = products.find(p => String(p.id) === String(form.product_id));

  const fetchAll = () => {
    api.get('/sales').then(r => setSales(r.data));
    api.get('/products').then(r => setProducts(r.data));
  };
  useEffect(() => { fetchAll(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      await api.post('/sales', form);
      setSuccess('✅ Sale recorded! Stock updated automatically.');
      setForm({ product_id: '', quantity: '', selling_price: '', sale_date: '' });
      setTimeout(() => setSuccess(''), 4000);
      fetchAll();
    } catch (err) { setError(err.response?.data?.message || 'Failed.'); }
    finally { setLoading(false); }
  };

  const startEdit = (s) => { setEditId(s.id); setEditForm({ quantity: s.quantity, selling_price: s.selling_price, sale_date: s.sale_date?.split('T')[0] || '' }); };
  const saveEdit = async (id) => {
    try { await api.put(`/sales/${id}`, editForm); setEditId(null); fetchAll(); }
    catch { alert('Failed to update.'); }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this sale? Stock will be restored!')) return;
    try { await api.delete(`/sales/${id}`); fetchAll(); }
    catch (err) { alert(err.response?.data?.message || 'Failed.'); }
  };

  const totalRevenue = sales.reduce((s, sale) => s + sale.quantity * parseFloat(sale.selling_price), 0);
  const totalProfit  = sales.reduce((s, sale) => s + parseFloat(sale.profit), 0);

  const liveProfit = selectedProduct && form.selling_price && form.quantity
    ? (parseFloat(form.selling_price) - parseFloat(selectedProduct.purchase_price)) * parseInt(form.quantity || 0)
    : null;

  return (
    <div className="slide-up">
      {/* Summary Stats */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>
        <div className="stat-card" style={{ '--accent-color': 'var(--green)' }}>
          <div className="stat-icon" style={{ background: 'var(--green-lt)', color: 'var(--green)' }}>📤</div>
          <div><div className="stat-label">Total Sales</div><div className="stat-value" style={{ color: 'var(--green)' }}>{sales.length}</div></div>
        </div>
        <div className="stat-card" style={{ '--accent-color': 'var(--blue)' }}>
          <div className="stat-icon" style={{ background: 'var(--blue-lt)', color: 'var(--blue)' }}>💰</div>
          <div><div className="stat-label">Total Revenue</div><div className="stat-value" style={{ color: 'var(--blue)', fontSize: 18 }}>₹{totalRevenue.toLocaleString('en-IN')}</div></div>
        </div>
        <div className="stat-card" style={{ '--accent-color': 'var(--purple)' }}>
          <div className="stat-icon" style={{ background: 'var(--purple-lt)', color: 'var(--purple)' }}>📈</div>
          <div><div className="stat-label">Total Profit</div><div className="stat-value" style={{ color: 'var(--purple)', fontSize: 18 }}>₹{totalProfit.toLocaleString('en-IN')}</div></div>
        </div>
      </div>

      {/* Form */}
      <div className="section-box" style={{ borderLeft: '3px solid var(--green)' }}>
        <div className="section-box-header">
          <span className="section-box-title">📤 Record New Sale</span>
          <span style={{ fontSize: 12, color: 'var(--text3)' }}>Stock decreases automatically</span>
        </div>
        <div className="section-box-body">
          {error   && <div className="alert alert-error"   style={{ marginBottom: 16 }}>⚠️ {error}</div>}
          {success && <div className="alert alert-success" style={{ marginBottom: 16 }}>{success}</div>}
          <form onSubmit={handleAdd}>
            <div className="form-grid form-grid-4" style={{ marginBottom: 12 }}>
              <div className="form-group">
                <label className="form-label">Product *</label>
                <select className="form-select" required value={form.product_id} onChange={e => {
                  const p = products.find(p => String(p.id) === e.target.value);
                  setForm({ ...form, product_id: e.target.value, selling_price: p ? p.selling_price : '' });
                }}>
                  <option value="">Select product</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Quantity *</label>
                <input type="number" className="form-input" placeholder="1" required min="1"
                  value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Selling Price ₹ *</label>
                <input type="number" className="form-input" placeholder="e.g. 70000" required step="0.01"
                  value={form.selling_price} onChange={e => setForm({ ...form, selling_price: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Sale Date *</label>
                <input type="date" className="form-input" required
                  value={form.sale_date} onChange={e => setForm({ ...form, sale_date: e.target.value })} />
              </div>
            </div>

            {/* Live preview */}
            {selectedProduct && (
              <div style={{ display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
                <div className="alert alert-info" style={{ flex: 1 }}>
                  📦 Available Stock: <strong>{selectedProduct.stock}</strong>
                </div>
                <div className="alert alert-info" style={{ flex: 1 }}>
                  💰 Default Price: <strong>₹{parseFloat(selectedProduct.selling_price).toLocaleString('en-IN')}</strong>
                </div>
                {liveProfit !== null && (
                  <div className={`alert ${liveProfit >= 0 ? 'alert-success' : 'alert-error'}`} style={{ flex: 1 }}>
                    📈 Estimated Profit: <strong>₹{liveProfit.toLocaleString('en-IN')}</strong>
                  </div>
                )}
              </div>
            )}

            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? <><div className="spinner" /> Recording...</> : '📤 Record Sale'}
            </button>
          </form>
        </div>
      </div>

      {/* Sales History */}
      <div className="section-box">
        <div className="section-box-header">
          <span className="section-box-title">📋 Sales History</span>
          <span className="badge badge-green">{sales.length} sales</span>
        </div>
        {sales.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📤</div>
            <div className="empty-state-title">No sales yet</div>
            <div className="empty-state-text">Record your first sale above</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Sell Price</th>
                  <th>Revenue</th>
                  <th>Profit</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sales.map(s => (
                  <tr key={s.id} className={editId === s.id ? 'edit-row' : ''}>
                    {editId === s.id ? (
                      <>
                        <td style={{ fontWeight: 600 }}>{s.product_name}</td>
                        <td><input type="number" className="edit-input" value={editForm.quantity} onChange={e => setEditForm({ ...editForm, quantity: e.target.value })} style={{ width: 70 }} /></td>
                        <td><input type="number" step="0.01" className="edit-input" value={editForm.selling_price} onChange={e => setEditForm({ ...editForm, selling_price: e.target.value })} style={{ width: 100 }} /></td>
                        <td>—</td>
                        <td>—</td>
                        <td><input type="date" className="edit-input" value={editForm.sale_date} onChange={e => setEditForm({ ...editForm, sale_date: e.target.value })} /></td>
                        <td>
                          <div className="td-actions">
                            <button className="btn btn-success btn-sm" onClick={() => saveEdit(s.id)}>Save</button>
                            <button className="btn btn-outline btn-sm" onClick={() => setEditId(null)}>Cancel</button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td style={{ fontWeight: 600 }}>{s.product_name}</td>
                        <td><span className="badge badge-blue">{s.quantity}</span></td>
                        <td>₹{parseFloat(s.selling_price).toLocaleString('en-IN')}</td>
                        <td style={{ fontWeight: 600 }}>₹{(s.quantity * parseFloat(s.selling_price)).toLocaleString('en-IN')}</td>
                        <td><span className="badge badge-green">+₹{parseFloat(s.profit).toLocaleString('en-IN')}</span></td>
                        <td style={{ color: 'var(--text3)' }}>{new Date(s.sale_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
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
