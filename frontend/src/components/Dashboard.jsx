import React, { useState, useEffect } from 'react';
import { Building2, Tag, IndianRupee, Plus, ArrowRight, RefreshCw } from 'lucide-react';

export default function Dashboard({ currentUser, setView, setSelectedCompanyId }) {
  const [stats, setStats] = useState({
    totalCompanies: 0,
    totalQuotesCount: 0,
    totalValuation: 0,
    recentCompanies: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    if (!currentUser?.id) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/stats?userId=${currentUser.id}`);
      if (!response.ok) {
        throw new Error('Failed to load statistics.');
      }
      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard data from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [currentUser]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', gap: '0.5rem', color: 'var(--text-muted)' }}>
        <RefreshCw size={24} className="loading-icon" style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <div>
      <div className="header-row">
        <div className="page-title-area">
          <h1 className="page-title">Atlas Quote Book</h1>
          <p className="page-subtitle">Cloud database metrics and saved company quote rates</p>
        </div>
        <button className="secondary-btn" onClick={fetchStats} title="Refresh data">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {error && (
        <div style={{ color: 'var(--danger)', marginBottom: '1.5rem', background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          {error}
        </div>
      )}

      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-icon-container purple">
            <Building2 size={24} />
          </div>
          <div className="stat-details">
            <span className="stat-value">{stats.totalCompanies}</span>
            <span className="stat-label">Total Companies</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-container teal">
            <Tag size={24} />
          </div>
          <div className="stat-details">
            <span className="stat-value">{stats.totalQuotesCount}</span>
            <span className="stat-label">Total Quoted Items</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-container emerald">
            <IndianRupee size={24} />
          </div>
          <div className="stat-details">
            <span className="stat-value">₹{stats.totalValuation.toFixed(2)}</span>
            <span className="stat-label">Aggregate Valuation</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
        
        {/* Companies quick list */}
        <div className="info-card">
          <div className="info-card-header">
            <h3 className="info-card-title">Recent Companies</h3>
            <span className="info-card-badge badge-purple">Atlas</span>
          </div>
          <div className="info-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {stats.recentCompanies.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.9rem' }}>
                No companies registered yet. Create one to begin logging your product quotes.
              </p>
            ) : (
              <div className="info-card-items-list">
                {stats.recentCompanies.map(c => {
                  return (
                    <div 
                      key={c.id} 
                      className="info-card-item" 
                      style={{ 
                        justifyContent: 'space-between', 
                        cursor: 'pointer', 
                        padding: '0.5rem', 
                        borderRadius: 'var(--radius-sm)', 
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-color)'
                      }}
                      onClick={() => {
                        setSelectedCompanyId(c.id);
                        setView('companies');
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Building2 size={14} style={{ color: 'var(--color-primary)' }} />
                        <span style={{ fontWeight: '500' }}>{c.name}</span>
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {c.quotesCount} quotes <ArrowRight size={12} style={{ display: 'inline', marginLeft: '4px' }} />
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div className="info-card-actions">
            <button className="primary-btn" onClick={() => setView('companies')}>
              View All Companies
            </button>
          </div>
        </div>

        {/* Quick Guide Card */}
        <div className="info-card">
          <div className="info-card-header">
            <h3 className="info-card-title">How It Works</h3>
            <span className="info-card-badge badge-purple">Instructions</span>
          </div>
          <div className="info-card-body">
            <div className="info-card-items-list" style={{ gap: '0.85rem' }}>
              <div className="info-card-item">
                <span className="stat-icon-container purple" style={{ width: '24px', height: '24px', minWidth: '24px', fontSize: '0.8rem' }}>1</span>
                <span>Add client or supplier companies under the **Companies** tab.</span>
              </div>
              <div className="info-card-item">
                <span className="stat-icon-container purple" style={{ width: '24px', height: '24px', minWidth: '24px', fontSize: '0.8rem' }}>2</span>
                <span>Select a company to open its detailed **Quote Sheet**.</span>
              </div>
              <div className="info-card-item">
                <span className="stat-icon-container purple" style={{ width: '24px', height: '24px', minWidth: '24px', fontSize: '0.8rem' }}>3</span>
                <span>Add products and prices quoted for **only that company**.</span>
              </div>
            </div>
          </div>
          <div className="info-card-actions">
            <button className="secondary-btn" onClick={() => { setView('companies'); setSelectedCompanyId(null); }}>
              <Plus size={14} /> Add Company
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
