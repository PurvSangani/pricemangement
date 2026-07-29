import React, { useState, useEffect } from 'react';
import { Building2, Plus, Search, Mail, Phone, MapPin, Edit, Trash2, X, ArrowLeft, Tag, DollarSign, Save, RefreshCw } from 'lucide-react';

export default function Companies({ 
  currentUser,
  companies, 
  selectedCompanyId, 
  setSelectedCompanyId, 
  onAddCompany, 
  onEditCompany, 
  onDeleteCompany
}) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Company Modal forms
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [compName, setCompName] = useState('');
  const [compContact, setCompContact] = useState('');
  const [compPhone, setCompPhone] = useState('');
  const [compEmail, setCompEmail] = useState('');
  const [compAddress, setCompAddress] = useState('');
  const [compDescription, setCompDescription] = useState('');
  const [compError, setCompError] = useState('');

  // Product Quote states (nested within selected company)
  const [productQuotes, setProductQuotes] = useState([]);
  const [quotesLoading, setQuotesLoading] = useState(false);
  const [quotesError, setQuotesError] = useState('');

  // Product Quote Modal forms
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodUnit, setProdUnit] = useState('pcs');
  const [prodDescription, setProdDescription] = useState('');
  const [prodError, setProdError] = useState('');

  // General products catalog search states
  const [generalProducts, setGeneralProducts] = useState([]);
  const [catalogSearchTerm, setCatalogSearchTerm] = useState('');
  const [showCatalogSuggestions, setShowCatalogSuggestions] = useState(false);

  const activeCompany = companies.find(c => c.id === selectedCompanyId || c._id === selectedCompanyId);
  const companyId = activeCompany?._id || activeCompany?.id;

  const fetchGeneralProducts = async () => {
    if (!currentUser?.id) return;
    try {
      const response = await fetch(`/api/products?userId=${currentUser.id}`);
      if (response.ok) {
        const data = await response.json();
        setGeneralProducts(data);
      }
    } catch (err) {
      console.error('Error fetching general products:', err);
    }
  };

  useEffect(() => {
    fetchGeneralProducts();
  }, [currentUser]);

  useEffect(() => {
    const handleClickOutside = () => {
      setShowCatalogSuggestions(false);
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  // 1. Fetch quotes when selectedCompanyId changes
  const fetchProductQuotes = async () => {
    if (!companyId || !currentUser?.id) return;
    setQuotesLoading(true);
    setQuotesError('');
    try {
      const response = await fetch(`/api/quotes/${companyId}?userId=${currentUser.id}`);
      if (!response.ok) {
        throw new Error('Failed to load product pricing quotes.');
      }
      const data = await response.json();
      setProductQuotes(data);
    } catch (err) {
      console.error(err);
      setQuotesError('Could not load quotes from server.');
    } finally {
      setQuotesLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCompanyId) {
      fetchProductQuotes();
    } else {
      setProductQuotes([]);
    }
  }, [selectedCompanyId]);

  // ================= COMPANY CRUD FORMS =================
  const openAddCompanyModal = () => {
    setEditingCompany(null);
    setCompName('');
    setCompContact('');
    setCompPhone('');
    setCompEmail('');
    setCompAddress('');
    setCompDescription('');
    setCompError('');
    setIsCompanyModalOpen(true);
  };

  const openEditCompanyModal = (company, e) => {
    e.stopPropagation();
    setEditingCompany(company);
    setCompName(company.name);
    setCompContact(company.contact || '');
    setCompPhone(company.phone || '');
    setCompEmail(company.email || '');
    setCompAddress(company.address || '');
    setCompDescription(company.description || '');
    setCompError('');
    setIsCompanyModalOpen(true);
  };

  const handleCompanySubmit = (e) => {
    e.preventDefault();
    if (!compName.trim()) {
      setCompError('Company Name is required.');
      return;
    }

    const companyData = {
      name: compName.trim(),
      contact: compContact.trim(),
      phone: compPhone.trim(),
      email: compEmail.trim(),
      address: compAddress.trim(),
      description: compDescription.trim()
    };

    onAddCompany(companyData, editingCompany?.id || editingCompany?._id);
    setIsCompanyModalOpen(false);
  };

  // ================= PRODUCT QUOTES CRUD ACTIONS =================
  const openAddProductModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdSku('');
    setProdCategory('');
    setProdPrice('');
    setProdUnit('pcs');
    setProdDescription('');
    setProdError('');
    setCatalogSearchTerm('');
    setShowCatalogSuggestions(false);
    fetchGeneralProducts();
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product) => {
    setEditingProduct(product);
    setProdName(product.name);
    setProdSku(product.sku || '');
    setProdCategory(product.category || '');
    setProdPrice(product.price);
    setProdUnit(product.unit || 'pcs');
    setProdDescription(product.description || '');
    setProdError('');
    setIsProductModalOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    if (!prodName.trim()) {
      setProdError('Product Name is required.');
      return;
    }
    const priceNum = parseFloat(prodPrice);
    if (isNaN(priceNum) || priceNum < 0) {
      setProdError('Please enter a valid positive price.');
      return;
    }

    const productData = {
      userId: currentUser.id,
      name: prodName.trim(),
      sku: prodSku.trim(),
      category: prodCategory.trim(),
      price: priceNum,
      unit: prodUnit.trim(),
      description: prodDescription.trim()
    };

    try {
      if (editingProduct) {
        const response = await fetch(`/api/quotes/${companyId}/${editingProduct._id || editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData)
        });
        if (!response.ok) throw new Error('Failed to update quote.');
        const updated = await response.json();
        setProductQuotes(prev => prev.map(q => (q._id === updated._id || q.id === updated.id ? updated : q)));
      } else {
        const response = await fetch(`/api/quotes/${companyId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData)
        });
        if (!response.ok) throw new Error('Failed to create quote.');
        const created = await response.json();
        setProductQuotes(prev => [created, ...prev]);
      }
      setIsProductModalOpen(false);
    } catch (err) {
      console.error(err);
      setProdError('Failed to save to database. Check server connection.');
    }
  };

  const handleDeleteProductQuote = async (quoteId) => {
    if (!confirm('Are you sure you want to remove this product quote?')) return;
    try {
      const response = await fetch(`/api/quotes/${companyId}/${quoteId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete quote.');
      setProductQuotes(prev => prev.filter(q => q._id !== quoteId && q.id !== quoteId));
    } catch (err) {
      console.error(err);
      alert('Failed to delete from database.');
    }
  };

  // ================= FILTERS =================
  const filteredCompanies = companies.filter(c => {
    const term = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(term) ||
      (c.description && c.description.toLowerCase().includes(term)) ||
      (c.contact && c.contact.toLowerCase().includes(term))
    );
  });

  const filteredQuotes = productQuotes.filter(q => {
    const term = searchTerm.toLowerCase();
    return (
      q.name.toLowerCase().includes(term) ||
      (q.category && q.category.toLowerCase().includes(term)) ||
      (q.sku && q.sku.toLowerCase().includes(term))
    );
  });

  // ================= RENDER DETAILED DRILL DOWN VIEW =================
  if (selectedCompanyId && activeCompany) {
    return (
      <div>
        {/* Back and Title area */}
        <div className="header-row">
          <div className="page-title-area">
            <button 
              className="secondary-btn" 
              style={{ width: 'fit-content', padding: '0.5rem 1rem', marginBottom: '1rem', display: 'inline-flex', gap: '0.4rem', fontSize: '0.88rem' }}
              onClick={() => { setSelectedCompanyId(null); setSearchTerm(''); }}
            >
              <ArrowLeft size={16} /> Back to Companies
            </button>
            <h1 className="page-title">{activeCompany.name}</h1>
            <p className="page-subtitle">Product Quotes sheet for this specific client (MongoDB Atlas)</p>
          </div>
          
          <div className="controls-row">
            <div className="search-wrapper">
              <Search size={18} className="input-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search products in this list..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="primary-btn" onClick={openAddProductModal}>
              <Plus size={18} /> Add Product Price
            </button>
          </div>
        </div>

        {/* Company Summary Card */}
        <div className="info-card" style={{ marginBottom: '2rem', padding: '1.25rem 1.75rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', fontSize: '0.95rem' }}>
            {activeCompany.description && (
              <div style={{ flex: '1 1 300px' }}>
                <span className="form-label" style={{ marginBottom: '0.25rem', display: 'block' }}>Description</span>
                <p style={{ color: 'var(--text-main)' }}>{activeCompany.description}</p>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: '1 1 200px' }}>
              <span className="form-label">Contact Details</span>
              {activeCompany.contact && <div>👤 Contact: <strong>{activeCompany.contact}</strong></div>}
              {activeCompany.phone && <div>📞 Phone: {activeCompany.phone}</div>}
              {activeCompany.email && <div>✉ Email: {activeCompany.email}</div>}
              {activeCompany.address && <div>📍 Address: {activeCompany.address}</div>}
            </div>
          </div>
        </div>

        {/* Product Quotes Table */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#fff' }}>Quoted Prices</h2>
          <button className="action-icon-btn edit" onClick={fetchProductQuotes} title="Refresh quotes">
            <RefreshCw size={14} />
          </button>
        </div>

        {quotesLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '4rem', gap: '0.5rem', color: 'var(--text-muted)' }}>
            <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
            <span>Fetching quotes from MongoDB Atlas...</span>
          </div>
        ) : quotesError ? (
          <div className="empty-state" style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
            <p>{quotesError}</p>
            <button className="secondary-btn" onClick={fetchProductQuotes}>Retry</button>
          </div>
        ) : filteredQuotes.length === 0 ? (
          <div className="empty-state">
            <Tag size={48} className="empty-state-icon" />
            <h3 className="empty-state-title">No Quoted Products</h3>
            <p className="empty-state-text">
              {searchTerm 
                ? `No products match your search "${searchTerm}" for this company.`
                : "You haven't quoted any products to this company yet. Click 'Add Product Price' to save your first price."}
            </p>
            {!searchTerm && (
              <button className="primary-btn" onClick={openAddProductModal}>
                Add First Product
              </button>
            )}
          </div>
        ) : (
          <div className="table-container">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Unit</th>
                  <th style={{ textAlign: 'right' }}>Price Given</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuotes.map(item => {
                  const key = item._id || item.id;
                  return (
                    <tr key={key}>
                      <td style={{ fontWeight: '600' }}>
                        {item.name}
                        {item.description && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 'normal', marginTop: '0.15rem' }}>
                            {item.description}
                          </div>
                        )}
                      </td>
                      <td>{item.sku || 'N/A'}</td>
                      <td>
                        <span className="rate-badge regular" style={{ fontSize: '0.8rem' }}>
                          {item.category || 'General'}
                        </span>
                      </td>
                      <td>{item.unit || 'pcs'}</td>
                      <td className="rate-cell" style={{ textAlign: 'right', color: 'var(--success)' }}>
                        ₹{Number(item.price).toFixed(2)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button className="action-icon-btn edit" onClick={() => openEditProductModal(item)} title="Edit Price">
                            <Edit size={15} />
                          </button>
                          <button className="action-icon-btn delete" onClick={() => handleDeleteProductQuote(key)} title="Remove Product">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Product CRUD Modal */}
        {isProductModalOpen && (
          <div className="modal-overlay">
            <div className="modal-card">
              <div className="modal-header">
                <h2 className="modal-title">
                  {editingProduct ? 'Edit Quoted Price' : 'Add Product Price Quote'}
                </h2>
                <button className="modal-close" onClick={() => setIsProductModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleProductSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {!editingProduct && (
                  <div className="form-group" style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
                    <label className="form-label">Search General Product Catalog</label>
                    <div className="input-container">
                      <Search size={16} className="input-icon" />
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Type to search standard catalog..."
                        value={catalogSearchTerm}
                        onChange={(e) => {
                          setCatalogSearchTerm(e.target.value);
                          setShowCatalogSuggestions(true);
                        }}
                        onFocus={() => setShowCatalogSuggestions(true)}
                      />
                    </div>
                    
                    {showCatalogSuggestions && catalogSearchTerm && (
                      <div 
                        style={{
                          position: 'absolute',
                          top: '100%',
                          left: 0,
                          right: 0,
                          background: 'var(--bg-secondary)',
                          border: '1px solid var(--border-color)',
                          borderRadius: 'var(--radius-md)',
                          maxHeight: '200px',
                          overflowY: 'auto',
                          zIndex: 10,
                          boxShadow: 'var(--shadow-lg)',
                          marginTop: '0.25rem'
                        }}
                      >
                        {generalProducts
                          .filter(p => 
                            p.name.toLowerCase().includes(catalogSearchTerm.toLowerCase()) || 
                            (p.sku && p.sku.toLowerCase().includes(catalogSearchTerm.toLowerCase()))
                          )
                          .map(p => (
                            <div
                              key={p._id || p.id}
                              style={{
                                padding: '0.75rem 1rem',
                                cursor: 'pointer',
                                borderBottom: '1px solid var(--border-color)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                              onClick={() => {
                                setProdName(p.name);
                                setProdSku(p.sku || '');
                                setProdCategory(p.category || '');
                                setProdUnit(p.unit || 'pcs');
                                setProdDescription(p.description || '');
                                setCatalogSearchTerm(p.name);
                                setShowCatalogSuggestions(false);
                              }}
                              onMouseEnter={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.05)'}
                              onMouseLeave={(e) => e.target.style.background = 'transparent'}
                            >
                              <div>
                                <div style={{ fontWeight: '600', color: '#fff' }}>{p.name}</div>
                                {p.sku && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SKU: {p.sku}</div>}
                              </div>
                              <span className="rate-badge regular" style={{ fontSize: '0.75rem' }}>{p.category || 'General'}</span>
                            </div>
                          ))}
                        {generalProducts.filter(p => 
                          p.name.toLowerCase().includes(catalogSearchTerm.toLowerCase()) || 
                          (p.sku && p.sku.toLowerCase().includes(catalogSearchTerm.toLowerCase()))
                        ).length === 0 && (
                          <div style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>
                            No matching catalog product found. You can enter details manually below.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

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

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Price Given (₹) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-input"
                      style={{ paddingLeft: '1rem' }}
                      placeholder="e.g. 5.50"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pricing Unit</label>
                    <input
                      type="text"
                      className="form-input"
                      style={{ paddingLeft: '1rem' }}
                      placeholder="e.g. pcs, meter, kg"
                      value={prodUnit}
                      onChange={(e) => setProdUnit(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Quote Specifications / Notes</label>
                  <textarea
                    className="form-input"
                    style={{ paddingLeft: '1rem', height: '60px', resize: 'vertical' }}
                    placeholder="Specific terms, batch discount notes, etc."
                    value={prodDescription}
                    onChange={(e) => setProdDescription(e.target.value)}
                  />
                </div>

                {prodError && <div className="error-message">{prodError}</div>}

                <div className="modal-footer">
                  <button type="button" className="secondary-btn" onClick={() => setIsProductModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="primary-btn">
                    {editingProduct ? 'Save Quote' : 'Add Price Quote'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ================= RENDER COMPANY LIST VIEW =================
  return (
    <div>
      <div className="header-row">
        <div className="page-title-area">
          <h1 className="page-title">Companies Profile Book</h1>
          <p className="page-subtitle">Select a client company to manage their specific product prices (MongoDB Atlas)</p>
        </div>
        <div className="controls-row">
          <div className="search-wrapper">
            <Search size={18} className="input-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search companies by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="primary-btn" onClick={openAddCompanyModal}>
            <Plus size={18} /> Add Company
          </button>
        </div>
      </div>

      {filteredCompanies.length === 0 ? (
        <div className="empty-state">
          <Building2 size={48} className="empty-state-icon" />
          <h3 className="empty-state-title">No Companies Registered</h3>
          <p className="empty-state-text">
            {searchTerm 
              ? `No companies match your search "${searchTerm}".`
              : "Register your client or partner companies here. Once added, you can click on them to save specific product prices."}
          </p>
          {!searchTerm && (
            <button className="primary-btn" onClick={openAddCompanyModal}>
              Register First Company
            </button>
          )}
        </div>
      ) : (
        <div className="card-grid">
          {filteredCompanies.map(company => {
            const key = company._id || company.id;
            return (
              <div 
                key={key} 
                className="info-card" 
                style={{ cursor: 'pointer' }}
                onClick={() => { setSelectedCompanyId(key); setSearchTerm(''); }}
              >
                <div className="info-card-header">
                  <div>
                    <h3 className="info-card-title">{company.name}</h3>
                  </div>
                  <div className="stat-icon-container purple" style={{ width: '40px', height: '40px' }}>
                    <Building2 size={18} />
                  </div>
                </div>

                <div className="info-card-body">
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineBreak: 'anywhere' }}>
                    {company.description || 'No description added. Click to manage this company.'}
                  </p>
                  
                  {company.contact && (
                    <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-main)' }}>
                      👤 Contact: <strong>{company.contact}</strong>
                    </div>
                  )}
                </div>

                <div className="info-card-actions">
                  <button className="action-icon-btn edit" onClick={(e) => openEditCompanyModal(company, e)} title="Edit Company Details">
                    <Edit size={16} />
                  </button>
                  <button className="action-icon-btn delete" onClick={(e) => { e.stopPropagation(); onDeleteCompany(key); }} title="Delete Company">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Company Register CRUD Modal */}
      {isCompanyModalOpen && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2 className="modal-title">
                {editingCompany ? 'Edit Company Profile' : 'Register New Company'}
              </h2>
              <button className="modal-close" onClick={() => setIsCompanyModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCompanySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Company Name *</label>
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '1rem' }}
                  placeholder="e.g. Steel Dynamics Corp"
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Contact Person</label>
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '1rem' }}
                  placeholder="e.g. Jane Doe (Procurement Manager)"
                  value={compContact}
                  onChange={(e) => setCompContact(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '1rem' }}
                    placeholder="e.g. +1 555-0199"
                    value={compPhone}
                    onChange={(e) => setCompPhone(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    style={{ paddingLeft: '1rem' }}
                    placeholder="e.g. purchase@dynamics.com"
                    value={compEmail}
                    onChange={(e) => setCompEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Office Address</label>
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '1rem' }}
                  placeholder="e.g. 100 Industrial Parkway, Sector 4"
                  value={compAddress}
                  onChange={(e) => setCompAddress(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Company Notes / Description</label>
                <textarea
                  className="form-input"
                  style={{ paddingLeft: '1rem', height: '80px', resize: 'vertical' }}
                  placeholder="Briefly describe what they purchase or supply..."
                  value={compDescription}
                  onChange={(e) => setCompDescription(e.target.value)}
                />
              </div>

              {compError && <div className="error-message">{compError}</div>}

              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={() => setIsCompanyModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  {editingCompany ? 'Save Changes' : 'Register Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
