import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';

const ProductCatalog = ({ API_URL, token }) => {
  const [products, setProducts] = useState([]);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', default_price: '' });
  const [loading, setLoading] = useState(false);

  const fetchProducts = async () => {
    const res = await fetch(`${API_URL}/products`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      setProducts(data);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [API_URL, token]);

  const handleSave = async () => {
    if (!newProduct.name) return alert('Name is required');
    setLoading(true);
    try {
      await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newProduct)
      });
      setNewProduct({ name: '', description: '', default_price: '' });
      fetchProducts();
    } catch (err) {
      alert('Error saving product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Product Catalog</h1>
      <div className="card">
        <h3>Add / Update Product</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Product Name</label>
            <input 
              value={newProduct.name} 
              onChange={e => setNewProduct({...newProduct, name: e.target.value})}
              placeholder="e.g. Rice 25kg"
            />
          </div>
          <div className="form-group">
            <label>Default Price</label>
            <input 
              type="number"
              value={newProduct.default_price} 
              onChange={e => setNewProduct({...newProduct, default_price: e.target.value})}
              placeholder="0.00"
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <input 
              value={newProduct.description} 
              onChange={e => setNewProduct({...newProduct, description: e.target.value})}
              placeholder="Optional details"
            />
          </div>
        </div>
        <button className="btn-primary btn-full" style={{ marginTop: '1rem' }} onClick={handleSave} disabled={loading}>
          <Save size={18} /> {loading ? 'Saving...' : 'Save Product'}
        </button>
      </div>

      <div className="card" style={{ padding: '0' }}>
        <h3>Saved Products</h3>
        {products.map(p => (
          <div key={p.id} className="history-card" onClick={() => setNewProduct(p)}>
            <div className="history-info">
              <h4>{p.name}</h4>
              <p>{p.description || 'No description'}</p>
            </div>
            <div className="history-amount">
              ₹{p.default_price}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductCatalog;
