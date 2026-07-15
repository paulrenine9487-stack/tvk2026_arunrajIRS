import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import api from '../services/api';

const TABS = ['news', 'videos', 'gallery', 'grievances'];

export default function AdminPanel() {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('news');
  const [data, setData] = useState({ news: [], videos: [], gallery: [], grievances: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) navigate('/webmastertvk');
  }, [user, navigate]);

  const fetchAll = useCallback(async () => {
    try {
      const [newsRes, videosRes, galleryRes, grievancesRes] = await Promise.all([
        api.get('/news'),
        api.get('/videos'),
        api.get('/gallery'),
        api.get('/grievances'),
      ]);
      setData({
        news: Array.isArray(newsRes.data) ? newsRes.data : [],
        videos: Array.isArray(videosRes.data) ? videosRes.data : [],
        gallery: Array.isArray(galleryRes.data) ? galleryRes.data : [],
        grievances: Array.isArray(grievancesRes.data) ? grievancesRes.data : [],
      });
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleDelete = async (type, id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await api.delete(`/${type}/${id}`);
      fetchAll();
    } catch (err) {
      alert('Delete failed: ' + (err?.response?.data?.error || err.message));
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/webmastertvk');
  };

  if (!user) return null;

  const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'â€”';

  const tableCellStyle = { padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)', fontSize: '0.85rem', color: 'var(--text-color)' };
  const tableHeaderStyle = { ...tableCellStyle, fontWeight: 700, background: 'rgba(122,12,26,0.05)', color: 'var(--primary)', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-color)' }}>
      {/* Admin Header */}
      <div style={{ background: 'var(--primary)', color: '#fff', padding: '1rem 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <img src="/images/tvklogo.png" alt="TVK" style={{ width: 35, height: 35, objectFit: 'contain' }} />
            <div>
              <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>TVK Admin Dashboard</h2>
              <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>Welcome, {user.username}</span>
            </div>
          </div>
          <button onClick={handleLogout} style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', padding: '0.4rem 1rem', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: '2px solid var(--border-color)', background: 'var(--bg-card)' }}>
        <div className="container" style={{ display: 'flex', gap: '0.25rem' }}>
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '0.85rem 1.5rem', background: activeTab === tab ? 'var(--primary)' : 'transparent',
                color: activeTab === tab ? '#fff' : 'var(--text-muted)', border: 'none', cursor: 'pointer',
                fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px',
                borderRadius: '6px 6px 0 0', transition: 'all 0.2s',
              }}
            >
              {tab === 'news' && <i className="fas fa-newspaper" style={{ marginRight: 6 }}></i>}
              {tab === 'videos' && <i className="fas fa-video" style={{ marginRight: 6 }}></i>}
              {tab === 'gallery' && <i className="fas fa-images" style={{ marginRight: 6 }}></i>}
              {tab === 'grievances' && <i className="fas fa-clipboard-list" style={{ marginRight: 6 }}></i>}
              {tab} ({data[tab].length})
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="container" style={{ padding: '2rem 0' }}>
        {loading ? (
          <div className="loading-placeholder">Loading admin data...</div>
        ) : (
          <div style={{ background: 'var(--bg-card)', borderRadius: 8, border: '1px solid var(--border-color)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {activeTab === 'news' && <><th style={tableHeaderStyle}>Title</th><th style={tableHeaderStyle}>Category</th><th style={tableHeaderStyle}>Date</th><th style={tableHeaderStyle}>Actions</th></>}
                  {activeTab === 'videos' && <><th style={tableHeaderStyle}>Title</th><th style={tableHeaderStyle}>URL/ID</th><th style={tableHeaderStyle}>Date</th><th style={tableHeaderStyle}>Actions</th></>}
                  {activeTab === 'gallery' && <><th style={tableHeaderStyle}>Caption</th><th style={tableHeaderStyle}>Image</th><th style={tableHeaderStyle}>Date</th><th style={tableHeaderStyle}>Actions</th></>}
                  {activeTab === 'grievances' && <><th style={tableHeaderStyle}>Tracking ID</th><th style={tableHeaderStyle}>Name</th><th style={tableHeaderStyle}>Ward</th><th style={tableHeaderStyle}>Type</th><th style={tableHeaderStyle}>Status</th><th style={tableHeaderStyle}>Date</th></>}
                </tr>
              </thead>
              <tbody>
                {data[activeTab].length === 0 ? (
                  <tr><td colSpan={6} style={{ ...tableCellStyle, textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>No {activeTab} found.</td></tr>
                ) : (
                  data[activeTab].map(item => {
                    if (activeTab === 'news') return (
                      <tr key={item.id}>
                        <td style={tableCellStyle}>{(item.title_ta || item.title_en || '').substring(0, 60)}</td>
                        <td style={tableCellStyle}><span className="badge badge-primary">{item.category}</span></td>
                        <td style={tableCellStyle}>{fmt(item.date || item.created_at)}</td>
                        <td style={tableCellStyle}>
                          <button onClick={() => handleDelete('news', item.id)} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '0.3rem 0.7rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>
                            <i className="fas fa-trash"></i> Delete
                          </button>
                        </td>
                      </tr>
                    );
                    if (activeTab === 'videos') return (
                      <tr key={item.id}>
                        <td style={tableCellStyle}>{item.title_ta || item.title_en}</td>
                        <td style={tableCellStyle}><code style={{ fontSize: '0.75rem' }}>{item.video_url}</code></td>
                        <td style={tableCellStyle}>{fmt(item.date || item.created_at)}</td>
                        <td style={tableCellStyle}>
                          <button onClick={() => handleDelete('videos', item.id)} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '0.3rem 0.7rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>
                            <i className="fas fa-trash"></i> Delete
                          </button>
                        </td>
                      </tr>
                    );
                    if (activeTab === 'gallery') return (
                      <tr key={item.id}>
                        <td style={tableCellStyle}>{item.caption_ta || item.caption_en || 'â€”'}</td>
                        <td style={tableCellStyle}><img src={item.image_url} alt="" style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4 }} /></td>
                        <td style={tableCellStyle}>{fmt(item.date || item.created_at)}</td>
                        <td style={tableCellStyle}>
                          <button onClick={() => handleDelete('gallery', item.id)} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '0.3rem 0.7rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>
                            <i className="fas fa-trash"></i> Delete
                          </button>
                        </td>
                      </tr>
                    );
                    if (activeTab === 'grievances') return (
                      <tr key={item.id}>
                        <td style={tableCellStyle}><code>{item.id}</code></td>
                        <td style={tableCellStyle}>{item.name}</td>
                        <td style={tableCellStyle}>{item.ward}</td>
                        <td style={tableCellStyle}>{item.problem_type}</td>
                        <td style={tableCellStyle}><span style={{ background: item.status === 'pending' ? '#fef3c7' : '#d1fae5', color: item.status === 'pending' ? '#92400e' : '#065f46', padding: '0.2rem 0.6rem', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700 }}>{item.status}</span></td>
                        <td style={tableCellStyle}>{fmt(item.date || item.created_at)}</td>
                      </tr>
                    );
                    return null;
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

