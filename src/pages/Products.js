// src/pages/Products.js
import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function Products() {
  const [products, setProducts]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [catName, setCatName]       = useState('');
  const [catMsg, setCatMsg]         = useState('');
  const [form, setForm] = useState({ name: '', category_id: '', purchase_price: '', selling_price: '', stock: '', min_stock: '5' });
  const [editId, setEditId]     = useState(null);
  const [editForm, setEditForm] = useState({});
  const [error, setError]   = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAll = () => {
    api.get('/products').then(r => setProducts(r.data));
    api.get('/categories').then(r => setCategories(r.data));
  };
  useEffect(() => { fetchAll(); }, []);

  const handleAddCat = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await api.post('/categories', { name: catName });
      setCatMsg(`✅ "${catName}" added!`);
      setCatName('');
      setTimeout(() => setCatMsg(''), 3000);
      fetchAll();
    } catch (err) { alert(err.response?.data?.message || 'Failed'); }
  };

  const handleDelCat = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    await api.delete(`/categories/${id}`);
    fetchAll();
  };

  const handleAdd = async (e) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      await api.post('/products', form);
      setSuccess('✅ Product added successfully!');
      setForm({ name: '', category_id: '', purchase_price: '', selling_price: '', stock: '', min_stock: '5' });
      setTimeout(() => setSuccess(''), 3000);
      fetchAll();
    } catch (err) { setError(err.response?.data?.message || 'Failed.'); }
    finally { setLoading(false); }
  };

  const startEdit = (p) => { setEditId(p.id); setEditForm({ name: p.name, category_id: p.category_id || '', purchase_price: p.purchase_price, selling_price: p.selling_price, min_stock: p.min_stock }); };
  const saveEdit = async (id) => {
    try { await api.put(`/products/${id}`, editForm); setEditId(null); fetchAll(); }
    catch (err) { alert('Failed to update.'); }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`); fetchAll();
  };

  const stockBadge = (p) => p.stock <= p.min_stock
    ? <span className="badge badge-red">⚠️ Low</span>
    : <span className="badge badge-green">✅ OK</span>;

  return (
    <div className="slide-up">
      {/* Step 1 — Categories */}
      <div className="section-box" style={{ borderLeft: '3px solid var(--amber)' }}>
        <div className="section-box-header">
          <span className="section-box-title">
            <span className="step-badge">1</span>
            Manage Categories
          </span>
          <span style={{ fontSize: 12, color: 'var(--text3)' }}>{categories.length} categories</span>
        </div>
        <div className="section-box-body">
          {catMsg && <div className="alert alert-success" style={{ marginBottom: 12 }}>{catMsg}</div>}
          <form onSubmit={handleAddCat} style={{ display: 'flex', gap: 10 }}>
            <input
              className="form-input"
              placeholder="Category name  e.g. Mobile Phones, Accessories..."
              value={catName}
              onChange={e => setCatName(e.target.value)}
            />
            <button type="submit" className="btn btn-outline" style={{ whiteSpace: 'nowrap' }}>+ Add</button>
          </form>
          {categories.length > 0 && (
            <div className="category-tags">
              {categories.map(c => (
                <span key={c.id} className="category-tag">
                  {c.name}
                  <button onClick={() => handleDelCat(c.id, c.name)} title="Delete">×</button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Step 2 — Add Product */}
      <div className="section-box" style={{ borderLeft: '3px solid var(--primary)' }}>
        <div className="section-box-header">
          <span className="section-box-title">
            <span className="step-badge">2</span>
            Add New Product
          </span>
        </div>
        <div className="section-box-body">
          {error   && <div className="alert alert-error"   style={{ marginBottom: 16 }}>⚠️ {error}</div>}
          {success && <div className="alert alert-success" style={{ marginBottom: 16 }}>{success}</div>}
          <form onSubmit={handleAdd}>
            <div className="form-grid form-grid-3" style={{ marginBottom: 12 }}>
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input className="form-input" placeholder="e.g. iPhone 15" required
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-select" required value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Purchase Price ₹ *</label>
                <input type="number" className="form-input" placeholder="60000" required step="0.01" min="0"
                  value={form.purchase_price} onChange={e => setForm({ ...form, purchase_price: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Selling Price ₹ *</label>
                <input type="number" className="form-input" placeholder="70000" required step="0.01" min="0"
                  value={form.selling_price} onChange={e => setForm({ ...form, selling_price: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Initial Stock</label>
                <input type="number" className="form-input" placeholder="0" min="0"
                  value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Min Stock Alert</label>
                <input type="number" className="form-input" placeholder="5" min="0"
                  value={form.min_stock} onChange={e => setForm({ ...form, min_stock: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><div className="spinner" /> Adding...</> : '+ Add Product'}
            </button>
          </form>
        </div>
      </div>

      {/* Product List */}
      <div className="section-box">
        <div className="section-box-header">
          <span className="section-box-title">📦 All Products</span>
          <span className="badge badge-blue">{products.length} items</span>
        </div>
        {products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📦</div>
            <div className="empty-state-title">No products yet</div>
            <div className="empty-state-text">Add a category first, then add your products above</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Buy Price</th>
                  <th>Sell Price</th>
                  <th>Margin</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} className={editId === p.id ? 'edit-row' : ''}>
                    {editId === p.id ? (
                      <>
                        <td><input className="edit-input" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} style={{ minWidth: 120 }} /></td>
                        <td>
                          <select className="edit-input" value={editForm.category_id} onChange={e => setEditForm({ ...editForm, category_id: e.target.value })}>
                            <option value="">None</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                        </td>
                        <td><input type="number" step="0.01" className="edit-input" value={editForm.purchase_price} onChange={e => setEditForm({ ...editForm, purchase_price: e.target.value })} style={{ width: 90 }} /></td>
                        <td><input type="number" step="0.01" className="edit-input" value={editForm.selling_price} onChange={e => setEditForm({ ...editForm, selling_price: e.target.value })} style={{ width: 90 }} /></td>
                        <td>—</td>
                        <td style={{ color: 'var(--text3)' }}>{p.stock}</td>
                        <td>{stockBadge(p)}</td>
                        <td>
                          <div className="td-actions">
                            <button className="btn btn-success btn-sm" onClick={() => saveEdit(p.id)}>Save</button>
                            <button className="btn btn-outline btn-sm" onClick={() => setEditId(null)}>Cancel</button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td style={{ fontWeight: 600 }}>{p.name}</td>
                        <td><span className="badge badge-purple">{p.category_name || '—'}</span></td>
                        <td>₹{parseFloat(p.purchase_price).toLocaleString('en-IN')}</td>
                        <td>₹{parseFloat(p.selling_price).toLocaleString('en-IN')}</td>
                        <td style={{ color: 'var(--green)', fontWeight: 600 }}>
                          +₹{(parseFloat(p.selling_price) - parseFloat(p.purchase_price)).toLocaleString('en-IN')}
                        </td>
                        <td style={{ fontWeight: 600 }}>{p.stock}</td>
                        <td>{stockBadge(p)}</td>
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
