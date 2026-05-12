import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

export default function ViewProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Product not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${id}`);
      navigate('/dashboard');
    } catch {
      setError('Failed to delete product.');
      setDeleting(false);
    }
  };

  const stockStatus =
    product?.quantity === 0 ? 'out-of-stock' :
    product?.quantity < 10 ? 'low-stock' : 'in-stock';

  const stockLabel =
    product?.quantity === 0 ? 'Out of Stock' :
    product?.quantity < 10 ? 'Low Stock' : 'In Stock';

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-screen"><div className="spinner"></div><p>Loading product...</p></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="empty-icon">⚠️</div>
          <h3>Error</h3>
          <p>{error}</p>
          <Link to="/dashboard" className="btn btn-primary">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Product Details</h1>
          <p className="page-subtitle">Full information about this product.</p>
        </div>
        <Link to="/dashboard" className="btn btn-ghost">← Back</Link>
      </div>

      <div className="product-detail-card">
        <div className="product-detail-image">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} />
          ) : (
            <div className="product-placeholder-lg">📦</div>
          )}
        </div>

        <div className="product-detail-info">
          <div className="detail-category-badge">{product.category || 'General'}</div>
          <h2 className="detail-name">{product.name}</h2>
          <p className="detail-description">{product.description || 'No description provided.'}</p>

          <div className="detail-stats">
            <div className="detail-stat">
              <span className="detail-stat-label">Price</span>
              <span className="detail-stat-value price">${Number(product.price).toFixed(2)}</span>
            </div>
            <div className="detail-stat">
              <span className="detail-stat-label">Quantity</span>
              <span className="detail-stat-value">{product.quantity} units</span>
            </div>
            <div className="detail-stat">
              <span className="detail-stat-label">Total Value</span>
              <span className="detail-stat-value">${(product.price * product.quantity).toFixed(2)}</span>
            </div>
            <div className="detail-stat">
              <span className="detail-stat-label">Status</span>
              <span className={`stock-badge ${stockStatus}`}>{stockLabel}</span>
            </div>
          </div>

          <div className="detail-meta">
            <span>Added: {new Date(product.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>

          <div className="detail-actions">
            <Link to={`/edit-product/${product._id}`} className="btn btn-edit">✏️ Edit Product</Link>
            <button className="btn btn-delete" onClick={handleDelete} disabled={deleting}>
              {deleting ? <span className="btn-spinner"></span> : '🗑️ Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
