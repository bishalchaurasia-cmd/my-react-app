import { Link } from 'react-router-dom';

export default function ProductCard({ product, onDelete }) {
  const stockStatus =
    product.quantity === 0 ? 'out-of-stock' :
    product.quantity < 10 ? 'low-stock' : 'in-stock';

  const stockLabel =
    product.quantity === 0 ? 'Out of Stock' :
    product.quantity < 10 ? 'Low Stock' : 'In Stock';

  return (
    <div className="product-card">
      <div className="product-card-image">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
        ) : null}
        <div className="product-placeholder" style={{ display: product.imageUrl ? 'none' : 'flex' }}>
          📦
        </div>
        <span className={`stock-badge ${stockStatus}`}>{stockLabel}</span>
      </div>

      <div className="product-card-body">
        <div className="product-category">{product.category || 'General'}</div>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">{product.description || 'No description provided.'}</p>

        <div className="product-meta">
          <span className="product-price">${Number(product.price).toFixed(2)}</span>
          <span className="product-qty">Qty: {product.quantity}</span>
        </div>

        <div className="product-actions">
          <Link to={`/products/${product._id}`} className="btn btn-view">View</Link>
          <Link to={`/edit-product/${product._id}`} className="btn btn-edit">Edit</Link>
          {onDelete && (
            <button className="btn btn-delete" onClick={() => onDelete(product._id)}>Delete</button>
          )}
        </div>
      </div>
    </div>
  );
}
