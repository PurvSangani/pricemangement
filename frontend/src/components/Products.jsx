import React, { useState, useEffect } from 'react';
import { Package, Plus, Search, Tag, Edit, Trash2, X, Info, RefreshCw } from 'lucide-react';

export default function Products({ currentUser }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal forms
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodUnit, setProdUnit] = useState('pcs');
  const [prodDescription, setProdDescription] = useState('');
  const [formError, setFormError] = useState('');

  const fetchProducts = async () => {
    if (!currentUser?.id) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/products?userId=${currentUser.id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch products catalog.');
      }
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
      setError('Could not load general products from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [currentUser]);

  const openAddModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdSku('');
    setProdCategory('');
    setProdUnit('pcs');
    setProdDescription('');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setProdName(product.name);
    setProdSku(product.sku || '');
    setProdCategory(product.category || '');
    setProdUnit(product.unit || 'pcs');
    setProdDescription(product.description || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prodName.trim()) {
      setFormError('Product Name is required.');
      return;
    }

    const productData = {
      userId: currentUser.id,
      name: prodName.trim(),
      sku: prodSku.trim(),
      category: prodCategory.trim(),
      unit: prodUnit.trim(),
      description: prodDescription.trim()
    };

    try {
      if (editingProduct) {
        // Edit Product
        const response = await fetch(`/api/products/${editingProduct._id || editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData)
        });
        if (!response.ok) throw new Error('Failed to update product.');
        const updated = await response.json();
        setProducts(prev => prev.map(p => (p._id === updated._id || p.id === updated.id ? updated : p)));
      } else {
        // Add Product
        const response = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData)
        });
        if (!response.ok) throw new Error('Failed to create product.');
        const created = await response.json();
        setProducts(prev => [created, ...prev]);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      setFormError('Failed to save to database. Check server connection.');
    }
  };

  const handleDelete = async (productId) => {
    if (!confirm('Are you sure you want to delete this product from the general catalog? (This will not delete existing quoted prices in companies).')) {
      return;
    }
    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete product.');
      setProducts(prev => prev.filter(p => p._id !== productId && p.id !== productId));
    } catch (err) {
      console.error(err);
      alert('Failed to delete product from database.');
    }
  };

  const filteredProducts = products.filter(p => {
    const term = searchTerm.toLowerCase();
    return (
      p.name.toLowerCase().includes(term) ||
      (p.sku && p.sku.toLowerCase().includes(term)) ||
      (p.category && p.category.toLowerCase().includes(term)) ||
      (p.description && p.description.toLowerCase().includes(term))
    );
  });

  return (
    <div>
      <div className="header-row">
        <div className="page-title-area">
          <h1 className="page-title">General Product Catalog</h1>
          <p className="page-subtitle">Add all standard products here. You can then quickly search and quote them for individual companies.</p>
        </div>
        <div className="controls-row">
          <div className="search-wrapper">
            <Search size={18} className="input-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search products by name, SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="primary-btn" onClick={openAddModal}>
            <Plus size={18} /> Add Product
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '4rem', gap: '0.5rem', color: 'var(--text-muted)' }}>
          <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
          <span>Syncing with products database...</span>
        </div>
      ) : error ? (
        <div className="empty-state" style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
          <p>{error}</p>
          <button className="secondary-btn" onClick={fetchProducts}>Retry</button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="empty-state">
          <Package size={48} className="empty-state-icon" />
          <h3 className="empty-state-title">No Products Found</h3>
          <p className="empty-state-text">
            {searchTerm 
              ? `No products match your search "${searchTerm}".`
              : "Register your standard catalog products here first. Once added, you can quote them with specific prices under any company."}
          </p>
          {!searchTerm && (
            <button className="primary-btn" onClick={openAddModal}>
              Add First Product
            </button>
          )}
        </div>
      ) : (
        <div className="card-grid">
          {filteredProducts.map(product => {
            const key = product._id || product.id;
            return (
              <div key={key} className="info-card">
                <div className="info-card-header">
                  <div style={{ flexGrow: 1, marginRight: '1rem' }}>
                    <h3 className="info-card-title">{product.name}</h3>
                    {product.sku && (
                      <span className="info-card-subtitle" style={{ display: 'block', marginTop: '0.2rem' }}>
                        SKU: <strong style={{ color: 'var(--text-main)' }}>{product.sku}</strong>
                      </span>
                    )}
                  </div>
                  <div className="stat-icon-container teal" style={{ width: '40px', height: '40px', minWidth: '40px' }}>
                    <Package size={18} />
                  </div>
                </div>

                <div className="info-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineBreak: 'anywhere' }}>
                    {product.description || 'No description added. Click edit to add product specifications.'}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                    {product.category && (
                      <span className="rate-badge regular" style={{ fontSize: '0.8rem' }}>
                        📂 {product.category}
                      </span>
                    )}
                    <span className="rate-badge regular" style={{ fontSize: '0.8rem' }}>
                      📦 Unit: {product.unit || 'pcs'}
                    </span>
                  </div>
                </div>

                <div className="info-card-actions">
                  <button className="action-icon-btn edit" onClick={() => openEditModal(product)} title="Edit Product">
                    <Edit size={16} />
                  </button>
                  <button className="action-icon-btn delete" onClick={() => handleDelete(key)} title="Delete Product">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product CRUD Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2 className="modal-title">
                {editingProduct ? 'Edit Product Details' : 'Add Product to Catalog'}
              </h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '1rem' }}
                  placeholder="e.g. Copper Tubing 1/2 inch"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">SKU / Serial No.</label>
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '1rem' }}
                    placeholder="e.g. COP-TUB-12"
                    value={prodSku}
                    onChange={(e) => setProdSku(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '1rem' }}
                    placeholder="e.g. Materials"
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Default Pricing Unit</label>
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '1rem' }}
                  placeholder="e.g. pcs, meter, kg"
                  value={prodUnit}
                  onChange={(e) => setProdUnit(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">General Specifications / Notes</label>
                <textarea
                  className="form-input"
                  style={{ paddingLeft: '1rem', height: '80px', resize: 'vertical' }}
                  placeholder="Standard weight, material quality details, etc."
                  value={prodDescription}
                  onChange={(e) => setProdDescription(e.target.value)}
                />
              </div>

              {formError && <div className="error-message">{formError}</div>}

              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  {editingProduct ? 'Save Product' : 'Add to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
