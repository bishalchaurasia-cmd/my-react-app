import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../api/axios';

const CATEGORIES = ['Electronics', 'Clothing', 'Food', 'Books', 'General', 'Other'];

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', description: '', price: '', quantity: '', category: 'General', imageUrl: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setForm({
          name: data.name,
          description: data.description || '',
          price: data.price,
          quantity: data.quantity,
          category: data.category || 'General',
          imageUrl: data.imageUrl || '',
        });
      } catch {
        setError('Failed to load product data.');
      } finally {
        setFetching(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await api.put(`/products/${id}`, {
        ...form,
        price: parseFloat(form.price),
        quantity: parseInt(form.quantity, 10),
      });
      setSuccess('Product updated successfully!');
      setTimeout(() => navigate(`/products/${id}`), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update product.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="page-container">
        <div className="loading-screen"><div className="spinner"></div><p>Loading...</p></div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Edit Product</h1>
          <p className="page-subtitle">Update the details of your product.</p>
        </div>
        <Link to={`/products/${id}`} className="btn btn-ghost">← Back</Link>
      </div>

      <div className="form-card">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Product Name *</label>
              <input type="text" id="name" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select id="category" name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" value={form.description} onChange={handleChange} rows={3} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Price ($) *</label>
              <input type="number" id="price" name="price" value={form.price} onChange={handleChange} min="0" step="0.01" required />
            </div>
            <div className="form-group">
              <label htmlFor="quantity">Quantity *</label>
              <input type="number" id="quantity" name="quantity" value={form.quantity} onChange={handleChange} min="0" required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="imageUrl">Image URL</label>
            <input type="url" id="imageUrl" name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://..." />
          </div>

          {form.imageUrl && (
            <div className="image-preview">
              <img src={form.imageUrl} alt="Preview" onError={(e) => e.target.style.display = 'none'} />
            </div>
          )}

          <div className="form-actions">
            <Link to={`/products/${id}`} className="btn btn-ghost">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={loading} id="update-product-btn">
              {loading ? <span className="btn-spinner"></span> : '✓ Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
