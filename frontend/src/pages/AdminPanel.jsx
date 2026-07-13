import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../AppContext';
import api from '../services/api';

export default function AdminPanel() {
  const navigate = useNavigate();
  const { 
    siteConfig, allNews, allProjects, allGallery, allVideos, refreshData, 
    formatDateString, getCategoryTamil 
  } = useContext(AppContext);

  const [activeTab, setActiveTab] = useState('settings');
  const [adminUser, setAdminUser] = useState('');

  // 1. General settings state
  const [settingsForm, setSettingsForm] = useState({});

  // 2. Breaking News Banner state
  const [breakingForm, setBreakingForm] = useState({});

  // 3. Home Positions Category spotlights state
  const [homePositions, setHomePositions] = useState([]);
  const [newPositionCategory, setNewPositionCategory] = useState('Constituency Work');
  const [newPositionLang, setNewPositionLang] = useState('Tamil');

  // 4. News Edit Form state
  const [newsEdit, setNewsEdit] = useState({
    id: '', category: 'Constituency Work', date: '', image_url: '', is_featured: false, is_breaking: false,
    is_latest: false, is_recommanded: false, title_en: '', title_ta: '', content_en: '', content_ta: ''
  });
  const [showNewsEditor, setShowNewsEditor] = useState(false);

  // 5. Welfare Project Edit Form state
  const [projectEdit, setProjectEdit] = useState({
    id: '', title_en: '', title_ta: '', description_en: '', description_ta: '',
    status: 'ongoing', location_en: '', location_ta: '', impact_en: '', impact_ta: '', date: ''
  });
  const [showProjectEditor, setShowProjectEditor] = useState(false);

  // 6. Gallery / Video Form state
  const [galleryForm, setGalleryForm] = useState({ id: '', caption_en: '', caption_ta: '', image_url: '', date: '' });
  const [videoForm, setVideoForm] = useState({ id: '', title_en: '', title_ta: '', video_url: '', thumbnail_url: '', date: '' });

  // 7. Grievances state
  const [grievances, setGrievances] = useState([]);

  // Log and loading states
  const [statusMessage, setStatusMessage] = useState({ type: '', msg: '' });
  const [aggregatorCount, setAggregatorCount] = useState(null);
  const [aggregating, setAggregating] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    const token = localStorage.getItem('tvk_admin_token');
    const user = localStorage.getItem('tvk_admin_user');
    if (!token) {
      navigate('/login');
    } else {
      setAdminUser(user || 'admin');
    }
  }, [navigate]);

  // Load backend grievances and initialize form states on context ready
  useEffect(() => {
    if (siteConfig && Object.keys(siteConfig).length > 0) {
      setSettingsForm({
        site_title_en: siteConfig.site_title_en || '',
        site_title_ta: siteConfig.site_title_ta || '',
        party_name_en: siteConfig.party_name_en || '',
        party_name_ta: siteConfig.party_name_ta || '',
        mla_name_en: siteConfig.mla_name_en || '',
        mla_name_ta: siteConfig.mla_name_ta || '',
        mla_title_en: siteConfig.mla_title_en || '',
        mla_title_ta: siteConfig.mla_title_ta || '',
        marquee_news_en: siteConfig.marquee_news_en || '',
        marquee_news_ta: siteConfig.marquee_news_ta || '',
        phone: siteConfig.phone || '',
        email: siteConfig.email || '',
        office_address_en: siteConfig.office_address_en || '',
        office_address_ta: siteConfig.office_address_ta || '',
        facebook: siteConfig.facebook || '',
        twitter: siteConfig.twitter || '',
        instagram: siteConfig.instagram || '',
        youtube: siteConfig.youtube || '',
        mla_image_url: siteConfig.mla_image_url || '',
        leader_image_url: siteConfig.leader_image_url || '',
        mla_father_en: siteConfig.mla_father_en || '',
        mla_father_ta: siteConfig.mla_father_ta || '',
        mla_age: siteConfig.mla_age || '',
        mla_voter_en: siteConfig.mla_voter_en || '',
        mla_voter_ta: siteConfig.mla_voter_ta || '',
        mla_prof_en: siteConfig.mla_prof_en || '',
        mla_prof_ta: siteConfig.mla_prof_ta || '',
        mla_spouse_en: siteConfig.mla_spouse_en || '',
        mla_spouse_ta: siteConfig.mla_spouse_ta || '',
        mla_margin_en: siteConfig.mla_margin_en || '',
        mla_margin_ta: siteConfig.mla_margin_ta || ''
      });

      setBreakingForm({
        breaking_title_en: siteConfig.breaking_title_en || '',
        breaking_title_ta: siteConfig.breaking_title_ta || '',
        breaking_category: siteConfig.breaking_category || 'Announcements',
        breaking_bg_color: siteConfig.breaking_bg_color || 'rgba(122, 12, 26, 0.1)',
        breaking_status: siteConfig.breaking_status || 'Active'
      });

      setHomePositions(siteConfig.home_positions || []);
    }

    // Load Petitions List
    const fetchGrievances = async () => {
      try {
        const res = await api.get('/grievances');
        setGrievances(res.data);
      } catch (err) {
        console.error('Failed to load petitions:', err.message);
      }
    };
    fetchGrievances();
  }, [siteConfig]);

  // Sign out
  const handleLogout = () => {
    localStorage.removeItem('tvk_admin_token');
    localStorage.removeItem('tvk_admin_user');
    navigate('/login');
  };

  // Image Upload helper
  const handleFileUpload = async (e, type, setter) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setter(prev => ({ ...prev, [type]: res.data.imageUrl }));
        showToast('success', 'Image uploaded successfully!');
      }
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Image upload failed.');
    }
  };

  const showToast = (type, msg) => {
    setStatusMessage({ type, msg });
    setTimeout(() => setStatusMessage({ type: '', msg: '' }), 5000);
  };

  // Settings Save
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/settings', settingsForm);
      if (res.data.success) {
        await refreshData();
        showToast('success', 'General settings successfully saved in MySQL.');
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  // Breaking banner save
  const handleSaveBreaking = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/settings', breakingForm);
      if (res.data.success) {
        await refreshData();
        showToast('success', 'Breaking news alert config saved successfully.');
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  // RSS News Aggregator trigger
  const handleTriggerRSS = async () => {
    setAggregating(true);
    setAggregatorCount(null);
    try {
      const res = await api.post('/news/fetch');
      if (res.data.success) {
        setAggregatorCount(res.data.addedCount);
        await refreshData();
        showToast('success', `Crawl complete. Added ${res.data.addedCount} new articles!`);
      }
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setAggregating(false);
    }
  };

  // Home category spotlights
  const handleAddPosition = async () => {
    const nextId = `pos_${Date.now()}`;
    const newPositions = [
      ...homePositions,
      { id: nextId, category: newPositionCategory, lang: newPositionLang, status: true }
    ];
    try {
      const res = await api.post('/settings', { home_positions: newPositions });
      if (res.data.success) {
        setHomePositions(newPositions);
        await refreshData();
        showToast('success', 'spotlight category spotlight added.');
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleTogglePosition = async (id) => {
    const updated = homePositions.map(pos => pos.id === id ? { ...pos, status: !pos.status } : pos);
    try {
      const res = await api.post('/settings', { home_positions: updated });
      if (res.data.success) {
        setHomePositions(updated);
        await refreshData();
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleDeletePosition = async (id) => {
    const filtered = homePositions.filter(pos => pos.id !== id);
    try {
      const res = await api.post('/settings', { home_positions: filtered });
      if (res.data.success) {
        setHomePositions(filtered);
        await refreshData();
        showToast('success', 'spotlight category spotlight removed.');
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  // Save News Card Entry
  const handleSaveNews = async (e) => {
    e.preventDefault();
    if (!newsEdit.date) {
      newsEdit.date = new Date().toISOString().split('T')[0];
    }
    try {
      const res = await api.post('/news', newsEdit);
      if (res.data.success) {
        await refreshData();
        setShowNewsEditor(false);
        showToast('success', 'News article successfully saved.');
        setNewsEdit({
          id: '', category: 'Constituency Work', date: '', image_url: '', is_featured: false, is_breaking: false,
          is_latest: false, is_recommanded: false, title_en: '', title_ta: '', content_en: '', content_ta: ''
        });
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleDeleteNews = async (id) => {
    if (!window.confirm('Are you sure you want to delete this news article?')) return;
    try {
      const res = await api.delete(`/news/${id}`);
      if (res.data.success) {
        await refreshData();
        showToast('success', 'News article deleted successfully.');
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  // Save Project Entry
  const handleSaveProject = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/projects', projectEdit);
      if (res.data.success) {
        await refreshData();
        setShowProjectEditor(false);
        showToast('success', 'Project successfully saved.');
        setProjectEdit({
          id: '', title_en: '', title_ta: '', description_en: '', description_ta: '',
          status: 'ongoing', location_en: '', location_ta: '', impact_en: '', impact_ta: '', date: ''
        });
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this welfare project?')) return;
    try {
      const res = await api.delete(`/projects/${id}`);
      if (res.data.success) {
        await refreshData();
        showToast('success', 'Project deleted successfully.');
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  // Save Gallery / Video Entry
  const handleSaveGallery = async (e) => {
    e.preventDefault();
    if (!galleryForm.date) galleryForm.date = new Date().toISOString().split('T')[0];
    try {
      const res = await api.post('/gallery', galleryForm);
      if (res.data.success) {
        await refreshData();
        showToast('success', 'Gallery item successfully saved.');
        setGalleryForm({ id: '', caption_en: '', caption_ta: '', image_url: '', date: '' });
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleDeleteGallery = async (id) => {
    if (!window.confirm('Are you sure you want to delete this gallery item?')) return;
    try {
      const res = await api.delete(`/gallery/${id}`);
      if (res.data.success) {
        await refreshData();
        showToast('success', 'Gallery item deleted successfully.');
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleSaveVideo = async (e) => {
    e.preventDefault();
    if (!videoForm.date) videoForm.date = new Date().toISOString().split('T')[0];
    try {
      const res = await api.post('/videos', videoForm);
      if (res.data.success) {
        await refreshData();
        showToast('success', 'Video item successfully saved.');
        setVideoForm({ id: '', title_en: '', title_ta: '', video_url: '', thumbnail_url: '', date: '' });
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleDeleteVideo = async (id) => {
    if (!window.confirm('Are you sure you want to delete this video?')) return;
    try {
      const res = await api.delete(`/videos/${id}`);
      if (res.data.success) {
        await refreshData();
        showToast('success', 'Video deleted successfully.');
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  return (
    <div className="admin-dashboard-container" style={{ display: 'flex', minHeight: '90vh' }}>
      
      {/* Sidebar Controls */}
      <aside className="admin-sidebar" style={{ width: '260px', background: 'var(--primary-dark)', color: 'white', padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
          <i className="fas fa-user-shield" style={{ fontSize: '1.8rem', color: 'var(--secondary)' }}></i>
          <div>
            <h4 style={{ margin: 0, fontSize: '1rem' }}>Welcome, {adminUser}</h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--secondary)' }}>CMS Control Panel</span>
          </div>
        </div>

        <ul className="admin-menu-list" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: 0, listStyle: 'none' }}>
          <li>
            <button className={`admin-menu-btn ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
              <i className="fas fa-cogs"></i> General Settings
            </button>
          </li>
          <li>
            <button className={`admin-menu-btn ${activeTab === 'breaking' ? 'active' : ''}`} onClick={() => setActiveTab('breaking')}>
              <i className="fas fa-bullhorn"></i> Breaking News
            </button>
          </li>
          <li>
            <button className={`admin-menu-btn ${activeTab === 'spotlights' ? 'active' : ''}`} onClick={() => setActiveTab('spotlights')}>
              <i className="fas fa-shapes"></i> Category Spotlights
            </button>
          </li>
          <li>
            <button className={`admin-menu-btn ${activeTab === 'news' ? 'active' : ''}`} onClick={() => setActiveTab('news')}>
              <i className="fas fa-newspaper"></i> News List
            </button>
          </li>
          <li>
            <button className={`admin-menu-btn ${activeTab === 'projects' ? 'active' : ''}`} onClick={() => setActiveTab('projects')}>
              <i className="fas fa-hand-holding-heart"></i> Welfare Projects
            </button>
          </li>
          <li>
            <button className={`admin-menu-btn ${activeTab === 'gallery' ? 'active' : ''}`} onClick={() => setActiveTab('gallery')}>
              <i className="fas fa-photo-video"></i> Gallery & Videos
            </button>
          </li>
          <li>
            <button className={`admin-menu-btn ${activeTab === 'grievances' ? 'active' : ''}`} onClick={() => setActiveTab('grievances')}>
              <i className="fas fa-id-card"></i> Grievance Petitions
            </button>
          </li>
        </ul>

        <button 
          className="admin-logout-btn" 
          onClick={handleLogout}
          style={{ 
            marginTop: 'auto', 
            backgroundColor: 'transparent', 
            border: '1px solid rgba(255,255,255,0.3)', 
            color: 'white', 
            padding: '0.6rem', 
            borderRadius: '4px',
            cursor: 'pointer',
            textAlign: 'center'
          }}
        >
          <i className="fas fa-sign-out-alt"></i> Log Out
        </button>
      </aside>

      {/* Main Panel Content Area */}
      <main className="admin-content-area" style={{ flexGrow: 1, padding: '2.5rem', backgroundColor: 'var(--bg-body)' }}>
        
        {statusMessage.msg && (
          <div 
            style={{ 
              marginBottom: '1.5rem', 
              padding: '1rem', 
              borderRadius: '6px', 
              fontWeight: 600, 
              backgroundColor: statusMessage.type === 'success' ? '#ebfbee' : '#fdf2f4',
              color: statusMessage.type === 'success' ? '#27ae60' : '#7a0c1a',
              border: `1px solid ${statusMessage.type === 'success' ? '#27ae60' : '#7a0c1a'}`
            }}
          >
            <i className={`fas ${statusMessage.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i> {statusMessage.msg}
          </div>
        )}

        {/* GENERAL SETTINGS PANEL */}
        {activeTab === 'settings' && (
          <div className="admin-panel-card">
            <h3>General Site Settings</h3>
            <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1.5rem' }}>
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Site Title (English)</label>
                  <input type="text" className="form-input" value={settingsForm.site_title_en || ''} onChange={e => setSettingsForm({ ...settingsForm, site_title_en: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Site Title (Tamil)</label>
                  <input type="text" className="form-input" value={settingsForm.site_title_ta || ''} onChange={e => setSettingsForm({ ...settingsForm, site_title_ta: e.target.value })} />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Party Branding Name (English)</label>
                  <input type="text" className="form-input" value={settingsForm.party_name_en || ''} onChange={e => setSettingsForm({ ...settingsForm, party_name_en: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Party Branding Name (Tamil)</label>
                  <input type="text" className="form-input" value={settingsForm.party_name_ta || ''} onChange={e => setSettingsForm({ ...settingsForm, party_name_ta: e.target.value })} />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">MLA Name (English)</label>
                  <input type="text" className="form-input" value={settingsForm.mla_name_en || ''} onChange={e => setSettingsForm({ ...settingsForm, mla_name_en: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">MLA Name (Tamil)</label>
                  <input type="text" className="form-input" value={settingsForm.mla_name_ta || ''} onChange={e => setSettingsForm({ ...settingsForm, mla_name_ta: e.target.value })} />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">MLA Profile Bio Title (English)</label>
                  <input type="text" className="form-input" value={settingsForm.mla_title_en || ''} onChange={e => setSettingsForm({ ...settingsForm, mla_title_en: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">MLA Profile Bio Title (Tamil)</label>
                  <input type="text" className="form-input" value={settingsForm.mla_title_ta || ''} onChange={e => setSettingsForm({ ...settingsForm, mla_title_ta: e.target.value })} />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Marquee News Ticker (English)</label>
                  <input type="text" className="form-input" value={settingsForm.marquee_news_en || ''} onChange={e => setSettingsForm({ ...settingsForm, marquee_news_en: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Marquee News Ticker (Tamil)</label>
                  <input type="text" className="form-input" value={settingsForm.marquee_news_ta || ''} onChange={e => setSettingsForm({ ...settingsForm, marquee_news_ta: e.target.value })} />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Office Address (English)</label>
                  <textarea className="form-textarea" rows="3" value={settingsForm.office_address_en || ''} onChange={e => setSettingsForm({ ...settingsForm, office_address_en: e.target.value })}></textarea>
                </div>
                <div className="form-group">
                  <label className="form-label">Office Address (Tamil)</label>
                  <textarea className="form-textarea" rows="3" value={settingsForm.office_address_ta || ''} onChange={e => setSettingsForm({ ...settingsForm, office_address_ta: e.target.value })}></textarea>
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label className="form-label">Office Mobile Number</label>
                  <input type="text" className="form-input" value={settingsForm.phone || ''} onChange={e => setSettingsForm({ ...settingsForm, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Office Email Address</label>
                  <input type="email" className="form-input" value={settingsForm.email || ''} onChange={e => setSettingsForm({ ...settingsForm, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">MLA Portrait Image URL</label>
                  <input type="text" className="form-input" value={settingsForm.mla_image_url || ''} onChange={e => setSettingsForm({ ...settingsForm, mla_image_url: e.target.value })} />
                  <input type="file" accept="image/*" style={{ marginTop: '5px', fontSize: '0.8rem' }} onChange={(e) => handleFileUpload(e, 'mla_image_url', setSettingsForm)} />
                </div>
              </div>

              <button type="submit" className="form-submit-btn" style={{ maxWidth: '250px' }}>
                Save Settings
              </button>
            </form>
          </div>
        )}

        {/* BREAKING NEWS CONFIG */}
        {activeTab === 'breaking' && (
          <div className="admin-panel-card">
            <h3>Top Breaking Alert Banner Setup</h3>
            <form onSubmit={handleSaveBreaking} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1.5rem' }}>
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Entire Alert Title (English)</label>
                  <textarea className="form-textarea" rows="3" required value={breakingForm.breaking_title_en || ''} onChange={e => setBreakingForm({ ...breakingForm, breaking_title_en: e.target.value })}></textarea>
                </div>
                <div className="form-group">
                  <label className="form-label">Entire Alert Title (Tamil)</label>
                  <textarea className="form-textarea" rows="3" required value={breakingForm.breaking_title_ta || ''} onChange={e => setBreakingForm({ ...breakingForm, breaking_title_ta: e.target.value })}></textarea>
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label className="form-label">Alert Category Label</label>
                  <select className="form-input" value={breakingForm.breaking_category || 'Announcements'} onChange={e => setBreakingForm({ ...breakingForm, breaking_category: e.target.value })}>
                    <option value="Constituency Work">Constituency Work</option>
                    <option value="Welfare Activities">Welfare Activities</option>
                    <option value="Press Releases">Press Releases</option>
                    <option value="Greetings & Wishes">Greetings & Wishes</option>
                    <option value="Official Events">Official Events</option>
                    <option value="Party Activities">Party Activities</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Banner Background Color</label>
                  <input type="text" className="form-input" placeholder="e.g. rgba(122, 12, 26, 0.1) or #7a0c1a" value={breakingForm.breaking_bg_color || ''} onChange={e => setBreakingForm({ ...breakingForm, breaking_bg_color: e.target.value })} />
                </div>

                <div className="form-group">
                  <label className="form-label">Display Status</label>
                  <select className="form-input" value={breakingForm.breaking_status || 'Active'} onChange={e => setBreakingForm({ ...breakingForm, breaking_status: e.target.value })}>
                    <option value="Active">Active</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="form-submit-btn" style={{ maxWidth: '250px' }}>
                Save Breaking Alert
              </button>
            </form>
          </div>
        )}

        {/* CATEGORY SPOTLIGHTS */}
        {activeTab === 'spotlights' && (
          <div className="admin-panel-card">
            <h3>Homepage Category Spotlights</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Select which news categories should have their own spotlight block sections on the homepage.</p>

            <div className="form-row-3" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginBottom: '2rem' }}>
              <div className="form-group">
                <label className="form-label">News Category</label>
                <select className="form-input" value={newPositionCategory} onChange={e => setNewPositionCategory(e.target.value)}>
                  <option value="Constituency Work">Constituency Work</option>
                  <option value="Welfare Activities">Welfare Activities</option>
                  <option value="Press Releases">Press Releases</option>
                  <option value="Greetings & Wishes">Greetings & Wishes</option>
                  <option value="Official Events">Official Events</option>
                  <option value="Party Activities">Party Activities</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Spotlight Language</label>
                <select className="form-input" value={newPositionLang} onChange={e => setNewPositionLang(e.target.value)}>
                  <option value="Tamil">Tamil</option>
                  <option value="English">English</option>
                </select>
              </div>

              <button className="form-submit-btn" type="button" onClick={handleAddPosition} style={{ height: '40px', padding: '0 1.5rem', width: 'auto' }}>
                Add Spotlight Column
              </button>
            </div>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Language</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {homePositions.map(pos => (
                  <tr key={pos.id}>
                    <td><strong>{pos.category}</strong></td>
                    <td>{pos.lang}</td>
                    <td>
                      <button 
                        className={`btn ${pos.status ? 'btn-success' : 'btn-danger'}`} 
                        onClick={() => handleTogglePosition(pos.id)}
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                      >
                        {pos.status ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td>
                      <button 
                        className="btn btn-danger" 
                        onClick={() => handleDeletePosition(pos.id)}
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* NEWS LIST / EDITOR */}
        {activeTab === 'news' && (
          <div className="admin-panel-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3>News & Press Updates</h3>
              
              <div style={{ display: 'flex', gap: '10px' }}>
                {/* News Crawler Aggregator */}
                <button 
                  className="btn btn-warning" 
                  disabled={aggregating}
                  onClick={handleTriggerRSS}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <i className={`fas fa-sync-alt ${aggregating ? 'fa-spin' : ''}`}></i>
                  {aggregating ? 'Crawl Crawling...' : 'Crawl Google News RSS'}
                </button>

                <button 
                  className="btn btn-success" 
                  onClick={() => {
                    setNewsEdit({
                      id: '', category: 'Constituency Work', date: new Date().toISOString().split('T')[0], image_url: '', is_featured: false, is_breaking: false,
                      is_latest: false, is_recommanded: false, title_en: '', title_ta: '', content_en: '', content_ta: ''
                    });
                    setShowNewsEditor(true);
                  }}
                >
                  <i className="fas fa-plus"></i> Create Post
                </button>
              </div>
            </div>

            {/* News Form Editor Panel */}
            {showNewsEditor && (
              <div style={{ border: '1px solid var(--border-color)', padding: '2rem', borderRadius: '8px', marginBottom: '2.5rem', backgroundColor: 'rgba(0,0,0,0.02)' }}>
                <h4>{newsEdit.id ? 'Edit Post Entry' : 'Create New News Post'}</h4>
                <form onSubmit={handleSaveNews} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}>
                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Article Title (English) *</label>
                      <input type="text" className="form-input" required value={newsEdit.title_en} onChange={e => setNewsEdit({ ...newsEdit, title_en: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Article Title (Tamil) *</label>
                      <input type="text" className="form-input" required value={newsEdit.title_ta} onChange={e => setNewsEdit({ ...newsEdit, title_ta: e.target.value })} />
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Category Group *</label>
                      <select className="form-input" value={newsEdit.category} onChange={e => setNewsEdit({ ...newsEdit, category: e.target.value })}>
                        <option value="Constituency Work">Constituency Work</option>
                        <option value="Welfare Activities">Welfare Activities</option>
                        <option value="Press Releases">Press Releases</option>
                        <option value="Greetings & Wishes">Greetings & Wishes</option>
                        <option value="Official Events">Official Events</option>
                        <option value="Party Activities">Party Activities</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Article Publication Date</label>
                      <input type="date" className="form-input" value={newsEdit.date} onChange={e => setNewsEdit({ ...newsEdit, date: e.target.value })} />
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Featured Image URL</label>
                      <input type="text" className="form-input" placeholder="/images/welcome.jpg or external url" value={newsEdit.image_url} onChange={e => setNewsEdit({ ...newsEdit, image_url: e.target.value })} />
                      <input type="file" accept="image/*" style={{ marginTop: '5px', fontSize: '0.8rem' }} onChange={(e) => handleFileUpload(e, 'image_url', setNewsEdit)} />
                    </div>

                    <div className="form-group" style={{ display: 'flex', gap: '20px', alignItems: 'center', height: '100%', marginTop: '25px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600 }}>
                        <input type="checkbox" checked={newsEdit.is_featured} onChange={e => setNewsEdit({ ...newsEdit, is_featured: e.target.checked })} />
                        Featured Main Banner
                      </label>
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Content Body (English)</label>
                      <textarea className="form-textarea" rows="6" value={newsEdit.content_en} onChange={e => setNewsEdit({ ...newsEdit, content_en: e.target.value })}></textarea>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Content Body (Tamil)</label>
                      <textarea className="form-textarea" rows="6" value={newsEdit.content_ta} onChange={e => setNewsEdit({ ...newsEdit, content_ta: e.target.value })}></textarea>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button type="submit" className="form-submit-btn" style={{ width: '200px' }}>Save Post</button>
                    <button type="button" className="btn" style={{ border: '1px solid var(--border-color)', color: 'var(--text-color)' }} onClick={() => setShowNewsEditor(false)}>Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Post Image</th>
                  <th>Title (Tamil)</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allNews.map(item => (
                  <tr key={item.id}>
                    <td>
                      <img src={item.image_url || '/images/welcome.jpg'} alt="News Thumbnail" style={{ width: '60px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} referrerPolicy="no-referrer" />
                    </td>
                    <td><strong>{item.title_ta || 'No Tamil Title'}</strong></td>
                    <td>{getCategoryTamil(item.category)}</td>
                    <td>{item.date}</td>
                    <td>
                      <button 
                        className="btn btn-warning" 
                        onClick={() => {
                          setNewsEdit({ ...item });
                          setShowNewsEditor(true);
                        }}
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', marginRight: '6px' }}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-danger" 
                        onClick={() => handleDeleteNews(item.id)}
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* WELFARE PROJECTS */}
        {activeTab === 'projects' && (
          <div className="admin-panel-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3>Welfare Projects & Schemes</h3>
              <button 
                className="btn btn-success" 
                onClick={() => {
                  setProjectEdit({
                    id: '', title_en: '', title_ta: '', description_en: '', description_ta: '',
                    status: 'ongoing', location_en: '', location_ta: '', impact_en: '', impact_ta: '', date: new Date().toISOString().split('T')[0]
                  });
                  setShowProjectEditor(true);
                }}
              >
                <i className="fas fa-plus"></i> Add Scheme
              </button>
            </div>

            {showProjectEditor && (
              <div style={{ border: '1px solid var(--border-color)', padding: '2rem', borderRadius: '8px', marginBottom: '2.5rem', backgroundColor: 'rgba(0,0,0,0.02)' }}>
                <h4>{projectEdit.id ? 'Edit Welfare Project' : 'Create New Welfare Project'}</h4>
                <form onSubmit={handleSaveProject} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}>
                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Project Title (English)</label>
                      <input type="text" className="form-input" required value={projectEdit.title_en} onChange={e => setProjectEdit({ ...projectEdit, title_en: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Project Title (Tamil)</label>
                      <input type="text" className="form-input" required value={projectEdit.title_ta} onChange={e => setProjectEdit({ ...projectEdit, title_ta: e.target.value })} />
                    </div>
                  </div>

                  <div className="form-row-3">
                    <div className="form-group">
                      <label className="form-label">Project Status</label>
                      <select className="form-input" value={projectEdit.status} onChange={e => setProjectEdit({ ...projectEdit, status: e.target.value })}>
                        <option value="completed">Completed</option>
                        <option value="ongoing">Ongoing</option>
                        <option value="planned">Planned</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Location (English)</label>
                      <input type="text" className="form-input" value={projectEdit.location_en} onChange={e => setProjectEdit({ ...projectEdit, location_en: e.target.value })} />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Location (Tamil)</label>
                      <input type="text" className="form-input" value={projectEdit.location_ta} onChange={e => setProjectEdit({ ...projectEdit, location_ta: e.target.value })} />
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Impact Description (English)</label>
                      <input type="text" className="form-input" value={projectEdit.impact_en} onChange={e => setProjectEdit({ ...projectEdit, impact_en: e.target.value })} />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Impact Description (Tamil)</label>
                      <input type="text" className="form-input" value={projectEdit.impact_ta} onChange={e => setProjectEdit({ ...projectEdit, impact_ta: e.target.value })} />
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Description (English)</label>
                      <textarea className="form-textarea" rows="4" value={projectEdit.description_en} onChange={e => setProjectEdit({ ...projectEdit, description_en: e.target.value })}></textarea>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description (Tamil)</label>
                      <textarea className="form-textarea" rows="4" value={projectEdit.description_ta} onChange={e => setProjectEdit({ ...projectEdit, description_ta: e.target.value })}></textarea>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button type="submit" className="form-submit-btn" style={{ width: '200px' }}>Save Project</button>
                    <button type="button" className="btn" style={{ border: '1px solid var(--border-color)', color: 'var(--text-color)' }} onClick={() => setShowProjectEditor(false)}>Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title (Tamil)</th>
                  <th>Status</th>
                  <th>Location</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {allProjects.map(proj => (
                  <tr key={proj.id}>
                    <td><strong>{proj.title_ta || 'No Tamil Title'}</strong></td>
                    <td>
                      <span className={`project-status-badge status-${proj.status}`} style={{ textTransform: 'capitalize' }}>
                        {proj.status}
                      </span>
                    </td>
                    <td>{proj.location_ta}</td>
                    <td>
                      <button 
                        className="btn btn-warning" 
                        onClick={() => {
                          setProjectEdit({ ...proj });
                          setShowProjectEditor(true);
                        }}
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', marginRight: '6px' }}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-danger" 
                        onClick={() => handleDeleteProject(proj.id)}
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* GALLERY AND VIDEOS */}
        {activeTab === 'gallery' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            
            {/* Gallery manager */}
            <div className="admin-panel-card">
              <h3>Photo Gallery Items</h3>
              <form onSubmit={handleSaveGallery} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', margin: '1.5rem 0', padding: '1.5rem', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                <h5>Create/Edit Image item</h5>
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">Caption (English)</label>
                    <input type="text" className="form-input" required value={galleryForm.caption_en} onChange={e => setGalleryForm({ ...galleryForm, caption_en: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Caption (Tamil)</label>
                    <input type="text" className="form-input" required value={galleryForm.caption_ta} onChange={e => setGalleryForm({ ...galleryForm, caption_ta: e.target.value })} />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">Photo Image URL</label>
                    <input type="text" className="form-input" required placeholder="/images/... or URL" value={galleryForm.image_url} onChange={e => setGalleryForm({ ...galleryForm, image_url: e.target.value })} />
                    <input type="file" accept="image/*" style={{ marginTop: '5px', fontSize: '0.8rem' }} onChange={(e) => handleFileUpload(e, 'image_url', setGalleryForm)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date</label>
                    <input type="date" className="form-input" value={galleryForm.date} onChange={e => setGalleryForm({ ...galleryForm, date: e.target.value })} />
                  </div>
                </div>

                <button type="submit" className="form-submit-btn" style={{ maxWidth: '200px' }}>Save Photo</button>
              </form>

              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Caption (Tamil)</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {allGallery.map(item => (
                    <tr key={item.id}>
                      <td><img src={item.image_url} alt="Gallery" style={{ width: '60px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} /></td>
                      <td><strong>{item.caption_ta}</strong></td>
                      <td>{item.date}</td>
                      <td>
                        <button className="btn btn-danger" onClick={() => handleDeleteGallery(item.id)} style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Video Manager */}
            <div className="admin-panel-card">
              <h3>Video Feeds</h3>
              <form onSubmit={handleSaveVideo} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', margin: '1.5rem 0', padding: '1.5rem', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                <h5>Create/Edit Video Embed link</h5>
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">Video Title (English)</label>
                    <input type="text" className="form-input" required value={videoForm.title_en} onChange={e => setVideoForm({ ...videoForm, title_en: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Video Title (Tamil)</label>
                    <input type="text" className="form-input" required value={videoForm.title_ta} onChange={e => setVideoForm({ ...videoForm, title_ta: e.target.value })} />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">YouTube Embed URL *</label>
                    <input type="text" className="form-input" required placeholder="https://www.youtube.com/embed/XXXXX" value={videoForm.video_url} onChange={e => setVideoForm({ ...videoForm, video_url: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Thumbnail Image URL</label>
                    <input type="text" className="form-input" placeholder="/images/welcome.jpg or URL" value={videoForm.thumbnail_url} onChange={e => setVideoForm({ ...videoForm, thumbnail_url: e.target.value })} />
                    <input type="file" accept="image/*" style={{ marginTop: '5px', fontSize: '0.8rem' }} onChange={(e) => handleFileUpload(e, 'thumbnail_url', setVideoForm)} />
                  </div>
                </div>

                <button type="submit" className="form-submit-btn" style={{ maxWidth: '200px' }}>Save Video</button>
              </form>

              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title (Tamil)</th>
                    <th>Embed URL</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {allVideos.map(video => (
                    <tr key={video.id}>
                      <td><strong>{video.title_ta}</strong></td>
                      <td><code style={{ fontSize: '0.8rem' }}>{video.video_url}</code></td>
                      <td>
                        <button className="btn btn-danger" onClick={() => handleDeleteVideo(video.id)} style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* CITIZENS GRIEVANCES / PETITIONS DESK */}
        {activeTab === 'grievances' && (
          <div className="admin-panel-card">
            <h3>MLA Grievance Petitions Desk</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Direct citizen petitions submitted from Namakkal constituency office portal.</p>

            <table className="admin-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Petitioner Details</th>
                  <th>Ward & Category</th>
                  <th>Problem Details</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {grievances.map(pet => (
                  <tr key={pet.id}>
                    <td><code style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{pet.id}</code></td>
                    <td>
                      <div><strong>{pet.name}</strong></div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}><i className="fas fa-phone-alt"></i> {pet.phone}</div>
                      {pet.email && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}><i className="fas fa-envelope"></i> {pet.email}</div>}
                    </td>
                    <td>
                      <div>{pet.ward}</div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)' }}>{pet.problem_type}</div>
                    </td>
                    <td>
                      <p style={{ fontSize: '0.85rem', margin: 0, maxHeight: '80px', overflowY: 'auto', maxWidth: '300px', whiteSpace: 'pre-line' }}>{pet.details}</p>
                    </td>
                    <td>{formatDateString(pet.date)}</td>
                    <td>
                      <span className={`project-status-badge status-${pet.status === 'pending' ? 'planned' : pet.status === 'in_progress' ? 'ongoing' : 'completed'}`} style={{ textTransform: 'capitalize' }}>
                        {pet.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </main>
    </div>
  );
}
