import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import api from '../services/api';
import '../admin.css';

const THEMES = [
  { id: 'default', name: 'Default', primary: '#7A0C1A', secondary: '#D4AF37', accent: '#580812', btn: '#9E1527', header: '#ffffff' },
  { id: 'red', name: 'Red', primary: '#dc2626', secondary: '#fca5a5', accent: '#991b1b', btn: '#ef4444', header: '#ffffff' },
  { id: 'green', name: 'Green', primary: '#16a34a', secondary: '#86efac', accent: '#14532d', btn: '#22c55e', header: '#ffffff' },
  { id: 'blue', name: 'Blue', primary: '#2563eb', secondary: '#bfdbfe', accent: '#1e3a8a', btn: '#3b82f6', header: '#ffffff' },
  { id: 'purple', name: 'Purple', primary: '#9333ea', secondary: '#e9d5ff', accent: '#581c87', btn: '#a855f7', header: '#ffffff' },
  { id: 'orange', name: 'Orange', primary: '#ea580c', secondary: '#fed7aa', accent: '#7c2d12', btn: '#f97316', header: '#ffffff' },
  { id: 'dark', name: 'Dark', primary: '#1f2937', secondary: '#9ca3af', accent: '#111827', btn: '#374151', header: '#111827' },
  { id: 'classic', name: 'Classic', primary: '#334155', secondary: '#cbd5e1', accent: '#0f172a', btn: '#475569', header: '#ffffff' }
];

export default function AdminPanel() {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  
  const [activePanel, setActivePanel] = useState('dashboard');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState({ post: false, video: false, page: false, media: false, reporter: false });
  const [layoutMode, setLayoutMode] = useState('desktop');
  const [webSetupTab, setWebSetupTab] = useState('application');
  const [settingsTab, setSettingsTab] = useState('application');
  
  const [activeThemeId, setActiveThemeId] = useState(localStorage.getItem('tvk_active_theme') || 'default');
  const [previewThemeId, setPreviewThemeId] = useState(localStorage.getItem('tvk_active_theme') || 'default');

  const handleApplyTheme = (themeId) => {
    const t = THEMES.find(x => x.id === themeId);
    if (!t) return;
    setActiveThemeId(themeId);
    setPreviewThemeId(themeId);
    localStorage.setItem('tvk_active_theme', themeId);
    localStorage.setItem('tvk_active_theme_config', JSON.stringify(t));
    
    document.documentElement.style.setProperty('--primary', t.primary);
    document.documentElement.style.setProperty('--secondary', t.secondary);
    document.documentElement.style.setProperty('--primary-dark', t.accent);
    document.documentElement.style.setProperty('--primary-light', t.btn);
    if(t.id === 'dark') {
      document.body.classList.add('dark-theme');
      localStorage.setItem('tvk_theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('tvk_theme', 'light');
    }
  };

  const handleResetTheme = () => {
    handleApplyTheme('default');
    localStorage.removeItem('tvk_active_theme_config');
  };

  const [data, setData] = useState({ news: [], videos: [], gallery: [], grievances: [], subscribers: [] });
  const [loading, setLoading] = useState(true);
  const [viewGrievance, setViewGrievance] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, type: '', id: null });
  const [statusPrompt, setStatusPrompt] = useState({ show: false, status: '' });
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3500);
  };


  // -- LAYOUT EDITOR STATE --
  const defaultLayout = [
    { id: 'top_header', visible: true, name: 'Top Header & Navigation' },
    { id: 'hero', visible: true, name: 'Hero Banner' },
    { id: 'dynamic_category', visible: true, name: 'Dynamic Category Feeds' },
    { id: 'latest_news', visible: true, name: 'Latest News' },
    { id: 'community', visible: true, name: 'Constituency Work & Welfare' },
    { id: 'initiatives', visible: true, name: 'Official Initiatives' },
    { id: 'videos', visible: true, name: 'Video Feed' },
    { id: 'voices', visible: true, name: 'Citizen Voices' },
    { id: 'data_highlights', visible: true, name: 'Data Highlights' },
    { id: 'about', visible: true, name: 'About Minister' },
    { id: 'grievance', visible: true, name: 'Grievance Portal' },
    { id: 'contact', visible: true, name: 'Contact Section' },
    { id: 'footer', visible: true, name: 'Footer' }
  ];

  const [layoutItems, setLayoutItems] = useState(() => {
    try {
      const saved = localStorage.getItem('tvk_home_layout');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map(p => ({...p, name: defaultLayout.find(d => d.id === p.id)?.name || p.id}));
      }
    } catch (e) {}
    return defaultLayout;
  });

  const [previewWidth, setPreviewWidth] = useState('100%');
  const [layoutHistory, setLayoutHistory] = useState([layoutItems]);
  const [layoutHistoryIndex, setLayoutHistoryIndex] = useState(0);

  const saveLayoutState = (newLayout) => {
    const newHistory = layoutHistory.slice(0, layoutHistoryIndex + 1);
    newHistory.push(newLayout);
    setLayoutHistory(newHistory);
    setLayoutHistoryIndex(newHistory.length - 1);
    setLayoutItems(newLayout);
    
    localStorage.setItem('tvk_home_layout', JSON.stringify(newLayout));
  };

  const moveLayoutItem = (index, direction) => {
    if (direction === -1 && index === 0) return;
    if (direction === 1 && index === layoutItems.length - 1) return;
    const newLayout = [...layoutItems];
    const temp = newLayout[index];
    newLayout[index] = newLayout[index + direction];
    newLayout[index + direction] = temp;
    saveLayoutState(newLayout);
  };

  const toggleLayoutVisibility = (index) => {
    const newLayout = [...layoutItems];
    newLayout[index].visible = !newLayout[index].visible;
    saveLayoutState(newLayout);
  };

  const undoLayout = () => {
    if (layoutHistoryIndex > 0) {
      setLayoutHistoryIndex(layoutHistoryIndex - 1);
      const prev = layoutHistory[layoutHistoryIndex - 1];
      setLayoutItems(prev);
      localStorage.setItem('tvk_home_layout', JSON.stringify(prev));
    }
  };

  const redoLayout = () => {
    if (layoutHistoryIndex < layoutHistory.length - 1) {
      setLayoutHistoryIndex(layoutHistoryIndex + 1);
      const next = layoutHistory[layoutHistoryIndex + 1];
      setLayoutItems(next);
      localStorage.setItem('tvk_home_layout', JSON.stringify(next));
    }
  };

  const resetLayout = () => {
    saveLayoutState(defaultLayout);
  };
  // -- END LAYOUT EDITOR STATE --

  // Video Form State
  const [videoForm, setVideoForm] = useState({ video_url: '', title_en: '', title_ta: '', thumbnail_url: '' });
  const [thumbFile, setThumbFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  
  const [newsForm, setNewsForm] = useState({ category: 'News', title_en: '', title_ta: '', description: '', content: '' });
  const [newsImageFile, setNewsImageFile] = useState(null);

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
        subscribers: [], // Assuming subscriber api isn't fully ready but in state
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

  const handleDelete = (type, id) => {
    setDeleteConfirm({ show: true, type, id });
  };

  const handleConfirmDelete = async () => {
    const { type, id } = deleteConfirm;
    setDeleteConfirm({ show: false, type: '', id: null });
    try {
      await api.delete(`/${type}/${id}`);
      fetchAll();
    } catch (err) {
      showToast('Delete failed: ' + (err?.response?.data?.error || err.message), 'error');
    }
  };

  const handleUpdateGrievanceStatus = async (id, status, message) => {
    try {
      await api.put(`/grievances/${id}/status`, { status, message });
      fetchAll();
      setViewGrievance(prev => prev ? { ...prev, status } : null);
      showToast('Status updated successfully! Email sent to petitioner.', 'success');
    } catch (err) {
      showToast('Status update failed: ' + (err?.response?.data?.error || err.message), 'error');
    }
  };

  const handleSaveVideo = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    try {
      let uploadedVideoUrl = videoForm.video_url;
      let uploadedThumbUrl = videoForm.thumbnail_url;

      if (videoFile) {
        const formData = new FormData();
        formData.append('file', videoFile);
        const res = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (ev) => {
            if (ev.total) setUploadProgress(Math.round((ev.loaded * 100) / ev.total));
          }
        });
        if (res.data.imageUrl) uploadedVideoUrl = res.data.imageUrl;
      }
      
      if (thumbFile) {
        const formData = new FormData();
        formData.append('file', thumbFile);
        const res = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (res.data.imageUrl) uploadedThumbUrl = res.data.imageUrl;
      }

      await api.post('/videos', {
        title_en: videoForm.title_en,
        title_ta: videoForm.title_ta,
        video_url: uploadedVideoUrl,
        thumbnail_url: uploadedThumbUrl
      });
      
      showToast('Video saved successfully!', 'success');
      setVideoForm({ video_url: '', title_en: '', title_ta: '', thumbnail_url: '' });
      setThumbFile(null);
      setVideoFile(null);
      setUploadProgress(0);
      setActivePanel('video-list');
      fetchAll();
    } catch (err) {
      showToast('Failed to save video: ' + (err?.response?.data?.error || err.message), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveNews = async (e) => {
    e.preventDefault();
    if (!newsForm.title_en && !newsForm.title_ta) return alert('At least one title is required.');
    setIsSaving(true);
    try {
      let uploadedImageUrl = '';
      if (newsImageFile) {
        const formData = new FormData();
        formData.append('file', newsImageFile);
        const res = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (res.data.imageUrl) uploadedImageUrl = res.data.imageUrl;
      }
      
      const payload = {
        title_en: newsForm.title_en,
        title_ta: newsForm.title_ta,
        content_en: newsForm.content || newsForm.description,
        content_ta: newsForm.content || newsForm.description,
        category: newsForm.category,
        date: new Date().toISOString().split('T')[0],
        image_url: uploadedImageUrl || undefined
      };
      
      await api.post('/news', payload);
      alert('Post saved successfully!');
      setNewsForm({ category: 'News', title_en: '', title_ta: '', description: '', content: '' });
      setNewsImageFile(null);
      setActivePanel('news-list');
      fetchAll();
    } catch (err) {
      alert('Failed to save post: ' + (err?.response?.data?.error || err.message));
    } finally {
      setIsSaving(false);
    }
  };



  const handleLogout = () => {
    logout();
    navigate('/webmastertvk');
  };

  const toggleMenu = (menu) => {
    setExpandedMenus(prev => ({ ...prev, [menu]: !prev[menu] }));
  };

  if (!user) return null;

  const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

  return (
    <div className="admin-dashboard-container">
      {/* Top Header Bar */}
      <header className="top-header">
        <div className="header-brand">
          <img src="/images/tvklogo.png" alt="TVK Logo" style={{ height: '36px', width: '36px', objectFit: 'contain' }} />
          <span className="brand-text">TVK <span style={{ color: 'var(--secondary)' }}>TIRUCHENGODU</span></span>
        </div>
        <div className="header-center">
          <button className="header-btn" id="header-cache-clear-btn"><i className="fas fa-broom"></i> Cache Clear</button>
          <a href="/" className="header-btn" target="_blank" rel="noreferrer"><i className="fas fa-globe"></i> Website <i className="fas fa-external-link-alt" style={{ fontSize: '0.75rem' }}></i></a>
        </div>
        <div className="header-right">
          <button className="header-btn" style={{ border: 'none', background: 'none', fontSize: '1.1rem', color: '#64748b', cursor: 'pointer' }} title="Toggle Fullscreen"><i className="fas fa-expand"></i></button>
          <div className="header-profile" style={{ position: 'relative' }}>
            <div className="profile-trigger-btn" onClick={() => setIsProfileOpen(!isProfileOpen)} style={{ cursor: 'pointer' }}>
              <img src="/images/tvklogo.png" alt="Admin Avatar" />
              <div className="profile-info">
                <span className="profile-name">Admin</span>
                <span className="profile-role">Webmaster</span>
              </div>
              <i className="fas fa-chevron-down" style={{ fontSize: '0.75rem', color: '#64748b', marginLeft: '0.25rem' }}></i>
            </div>
            
            {isProfileOpen && (
              <div className="profile-dropdown-menu show" style={{ position: 'absolute', top: '115%', right: 0, backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', width: '180px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', zIndex: 1000, padding: '0.5rem 0', display: 'flex', flexDirection: 'column', animation: 'dropdownFadeIn 0.15s ease' }}>
                <a href="/" target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1rem', color: '#475569', fontSize: '0.85rem', fontWeight: 500, textDecoration: 'none' }} onMouseOver={e => { e.currentTarget.style.backgroundColor = '#fdf2f4'; e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.firstChild.style.color = 'var(--primary)'; }} onMouseOut={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#475569'; e.currentTarget.firstChild.style.color = '#94a3b8'; }}>
                  <i className="fas fa-globe" style={{ width: '16px', textAlign: 'center', color: '#94a3b8', transition: 'color 0.15s ease' }}></i> View Website
                </a>
                <div onClick={() => { setActivePanel('settings'); setIsProfileOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1rem', color: '#475569', fontSize: '0.85rem', fontWeight: 500, textDecoration: 'none', cursor: 'pointer' }} onMouseOver={e => { e.currentTarget.style.backgroundColor = '#fdf2f4'; e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.firstChild.style.color = 'var(--primary)'; }} onMouseOut={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#475569'; e.currentTarget.firstChild.style.color = '#94a3b8'; }}>
                  <i className="fas fa-cog" style={{ width: '16px', textAlign: 'center', color: '#94a3b8', transition: 'color 0.15s ease' }}></i> Settings
                </div>
                <div className="dropdown-divider" style={{ height: '1px', backgroundColor: '#e2e8f0', margin: '0.25rem 0' }}></div>
                <div onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1rem', color: '#475569', fontSize: '0.85rem', fontWeight: 500, textDecoration: 'none', cursor: 'pointer' }} onMouseOver={e => { e.currentTarget.style.backgroundColor = '#fdf2f4'; e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.firstChild.style.color = 'var(--primary)'; }} onMouseOut={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#475569'; e.currentTarget.firstChild.style.color = '#94a3b8'; }}>
                  <i className="fas fa-sign-out-alt" style={{ width: '16px', textAlign: 'center', color: '#94a3b8', transition: 'color 0.15s ease' }}></i> Sign Out
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="app-layout">
        {/* Left Sidebar */}
        <aside className="left-sidebar">
          <div className="sidebar-search">
            <input type="text" placeholder="Write Search..." />
          </div>
          <nav className="sidebar-menu">
            <button className={`sidebar-btn ${activePanel === 'dashboard' ? 'active' : ''}`} onClick={() => setActivePanel('dashboard')}>
              <i className="fas fa-chart-line"></i> Dashboard
            </button>

            <button className="sidebar-btn" onClick={() => setActivePanel('theme')}>
              <i className="fas fa-paint-roller"></i> Theme
            </button>

            <button className="sidebar-btn" onClick={() => setActivePanel('layout')}>
              <i className="fas fa-cubes"></i> Layout Editor
            </button>

            {/* Post */}
            <button className={`sidebar-btn sidebar-dropdown-btn ${expandedMenus.post ? 'open' : ''}`} onClick={() => toggleMenu('post')}>
              <i className="far fa-newspaper"></i> Post <i className="fas fa-chevron-left submenu-caret"></i>
            </button>
            {expandedMenus.post && (
              <div className="sidebar-submenu" style={{ display: 'block' }}>
                <button className={`sidebar-sub-btn ${activePanel === 'news-add' ? 'active' : ''}`} onClick={() => setActivePanel('news-add')}>
                  <i className="fas fa-circle"></i> Add Post
                </button>
                <button className={`sidebar-sub-btn ${activePanel === 'news-list' ? 'active' : ''}`} onClick={() => setActivePanel('news-list')}>
                  <i className="fas fa-circle"></i> Post List
                </button>
                <button className={`sidebar-sub-btn ${activePanel === 'news-breaking' ? 'active' : ''}`} onClick={() => setActivePanel('news-breaking')}>
                  <i className="fas fa-circle"></i> Breaking Post
                </button>
                <button className={`sidebar-sub-btn ${activePanel === 'news-trending' ? 'active' : ''}`} onClick={() => setActivePanel('news-trending')}>
                  <i className="fas fa-circle"></i> Trending News
                </button>
                <button className={`sidebar-sub-btn ${activePanel === 'news-Constituency Work' ? 'active' : ''}`} onClick={() => setActivePanel('news-Constituency Work')}>
                  <i className="fas fa-circle"></i> Constituency Work
                </button>
                <button className={`sidebar-sub-btn ${activePanel === 'news-Welfare Activities' ? 'active' : ''}`} onClick={() => setActivePanel('news-Welfare Activities')}>
                  <i className="fas fa-circle"></i> Welfare Activities
                </button>
                <button className={`sidebar-sub-btn ${activePanel === 'news-Official Events' ? 'active' : ''}`} onClick={() => setActivePanel('news-Official Events')}>
                  <i className="fas fa-circle"></i> Official Events
                </button>
                <button className={`sidebar-sub-btn ${activePanel === 'news-Press Releases' ? 'active' : ''}`} onClick={() => setActivePanel('news-Press Releases')}>
                  <i className="fas fa-circle"></i> Press Releases
                </button>
                <button className={`sidebar-sub-btn ${activePanel === 'news-Greetings & Wishes' ? 'active' : ''}`} onClick={() => setActivePanel('news-Greetings & Wishes')}>
                  <i className="fas fa-circle"></i> Greetings & Wishes
                </button>
                <button className={`sidebar-sub-btn ${activePanel === 'news-Party Activities' ? 'active' : ''}`} onClick={() => setActivePanel('news-Party Activities')}>
                  <i className="fas fa-circle"></i> Party Activities
                </button>
              </div>
            )}

            {/* Video Post */}
            <button className={`sidebar-btn sidebar-dropdown-btn ${expandedMenus.video ? 'open' : ''}`} onClick={() => toggleMenu('video')}>
              <i className="fas fa-video"></i> Video Post <i className="fas fa-chevron-left submenu-caret"></i>
            </button>
            {expandedMenus.video && (
              <div className="sidebar-submenu" style={{ display: 'block' }}>
                <button className={`sidebar-sub-btn ${activePanel === 'video-add' ? 'active' : ''}`} onClick={() => setActivePanel('video-add')}>
                  <i className="fas fa-circle"></i> Add Video Post
                </button>
                <button className={`sidebar-sub-btn ${activePanel === 'video-list' ? 'active' : ''}`} onClick={() => setActivePanel('video-list')}>
                  <i className="fas fa-circle"></i> Video Post List
                </button>
              </div>
            )}

            {/* Page */}
            <button className={`sidebar-btn sidebar-dropdown-btn ${expandedMenus.page ? 'open' : ''}`} onClick={() => toggleMenu('page')}>
              <i className="fas fa-list-ul"></i> Page <i className="fas fa-chevron-left submenu-caret"></i>
            </button>
            {expandedMenus.page && (
              <div className="sidebar-submenu" style={{ display: 'block' }}>
                <button className={`sidebar-sub-btn ${activePanel === 'header-navigation' ? 'active' : ''}`} onClick={() => setActivePanel('header-navigation')}>
                  <i className="fas fa-circle"></i> Header Navigation
                </button>
                <button className={`sidebar-sub-btn ${activePanel === 'footer-links' ? 'active' : ''}`} onClick={() => setActivePanel('footer-links')}>
                  <i className="fas fa-circle"></i> Footer Links
                </button>
              </div>
            )}

            <button className="sidebar-btn" onClick={() => setActivePanel('seo')}>
              <i className="fas fa-random"></i> SEO
            </button>
            
            <button className="sidebar-btn" onClick={() => setActivePanel('web-setup')}>
              <i className="fas fa-cog"></i> Web Setup
            </button>
            
            <button className="sidebar-btn" onClick={() => setActivePanel('settings')}>
              <i className="fas fa-sliders-h"></i> Settings
            </button>

            <button className="sidebar-btn" onClick={() => setActivePanel('subscribers')}>
              <i className="fas fa-users"></i> Subscribers
            </button>

            {/* Media Library */}
            <button className={`sidebar-btn sidebar-dropdown-btn ${expandedMenus.media ? 'open' : ''}`} onClick={() => toggleMenu('media')}>
              <i className="fas fa-images"></i> Media Library <i className="fas fa-chevron-left submenu-caret"></i>
            </button>
            {expandedMenus.media && (
              <div className="sidebar-submenu" style={{ display: 'block' }}>
                <button className={`sidebar-sub-btn ${activePanel === 'gallery-list' ? 'active' : ''}`} onClick={() => setActivePanel('gallery-list')}>
                  <i className="fas fa-circle"></i> Photo List
                </button>
              </div>
            )}

            {/* Reporter / Grievances */}
            <button className={`sidebar-btn sidebar-dropdown-btn ${expandedMenus.reporter ? 'open' : ''}`} onClick={() => toggleMenu('reporter')}>
              <i className="fas fa-user"></i> Reporter <i className="fas fa-chevron-left submenu-caret"></i>
              <span className="sidebar-btn-badge" style={{ marginLeft: '0.5rem', background: '#ef4444', color: '#fff', padding: '0.1rem 0.4rem', borderRadius: '10px', fontSize: '0.7rem', fontWeight: 800 }}>{data.grievances.length}</span>
            </button>
            {expandedMenus.reporter && (
              <div className="sidebar-submenu" style={{ display: 'block' }}>
                <button className={`sidebar-sub-btn ${activePanel === 'grievances-list' ? 'active' : ''}`} onClick={() => setActivePanel('grievances-list')}>
                  <i className="fas fa-circle"></i> Petitions Inbox
                </button>
              </div>
            )}

          </nav>
        </aside>

        {/* Main Content Container */}
        <main className="main-content-wrapper">
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>Loading admin data...</div>
          ) : (
            <>
              {activePanel === 'settings' && (
                <div className="admin-panel active" id="settings-panel">
                  <div className="panel-header">
                    <h3>Configuration Settings</h3>
                    <i className="fas fa-sliders-h" style={{ color: 'var(--primary)' }}></i>
                  </div>
                  
                  <div className="gov-settings-container">
                    {/* Left Navigation Card */}
                    <div className="gov-settings-sidebar">
                      <button type="button" className={`gov-settings-nav-item ${settingsTab === 'application' ? 'active' : ''}`} onClick={() => setSettingsTab('application')}>
                        <i className="fas fa-sliders-h"></i> Application Settings
                      </button>
                      <button type="button" className={`gov-settings-nav-item ${settingsTab === 'mla' ? 'active' : ''}`} onClick={() => setSettingsTab('mla')}>
                        <i className="fas fa-user-tie"></i> MLA / Party Profile
                      </button>
                      <button type="button" className={`gov-settings-nav-item ${settingsTab === 'social' ? 'active' : ''}`} onClick={() => setSettingsTab('social')}>
                        <i className="fas fa-share-alt"></i> Social API Setup
                      </button>
                      <button type="button" className={`gov-settings-nav-item ${settingsTab === 'mail' ? 'active' : ''}`} onClick={() => setSettingsTab('mail')}>
                        <i className="fas fa-envelope"></i> Mail Settings
                      </button>
                      <button type="button" className={`gov-settings-nav-item ${settingsTab === 'storage' ? 'active' : ''}`} onClick={() => setSettingsTab('storage')}>
                        <i className="fas fa-cloud-upload-alt"></i> Storage Credentials
                      </button>
                      <button type="button" className={`gov-settings-nav-item ${settingsTab === 'users' ? 'active' : ''}`} onClick={() => setSettingsTab('users')}>
                        <i className="fas fa-users-cog"></i> User Management
                      </button>
                      <button type="button" className={`gov-settings-nav-item ${settingsTab === 'fonts' ? 'active' : ''}`} onClick={() => setSettingsTab('fonts')}>
                        <i className="fas fa-font"></i> Font Settings
                      </button>
                      <button type="button" className={`gov-settings-nav-item ${settingsTab === 'language' ? 'active' : ''}`} onClick={() => setSettingsTab('language')}>
                        <i className="fas fa-language"></i> Language & Localization
                      </button>
                      <button type="button" className={`gov-settings-nav-item ${settingsTab === 'backup' ? 'active' : ''}`} onClick={() => setSettingsTab('backup')}>
                        <i className="fas fa-database"></i> Backup & Restore
                      </button>
                      <button type="button" className={`gov-settings-nav-item ${settingsTab === 'access' ? 'active' : ''}`} onClick={() => setSettingsTab('access')}>
                        <i className="fas fa-shield-alt"></i> Access Logs
                      </button>
                    </div>

                    {/* Right Content Panel */}
                    <div className="gov-settings-content">
                      <form id="config-form" onSubmit={(e) => { e.preventDefault(); alert('Saved!'); }}>
                        {settingsTab === 'application' && (
                          <div className="gov-settings-card">
                            <div className="gov-settings-card-title">Application Settings</div>
                            <div className="gov-settings-card-subtitle">Manage core website information, branding, and global settings.</div>
                            
                            <div className="gov-form-grid-3">
                              {/* Column 1 */}
                              <div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Website Name<span className="required">*</span></label>
                                  <input type="text" className="gov-form-input" id="cfg-site-title-en" defaultValue="TVK Tiruchengodu MLA | Minister Dr. K. G" required />
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Phone<span className="required">*</span></label>
                                  <input type="text" className="gov-form-input" id="cfg-phone" defaultValue="+91 4288 255555" required />
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Address<span className="required">*</span></label>
                                  <input type="text" className="gov-form-input" id="cfg-address-en" defaultValue="TVK Constituency Office, No. 45, Namakka" required />
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Website URL</label>
                                  <input type="text" className="gov-form-input" id="cfg-website" defaultValue="https://www.tvk-tiruchengodu-official.org.in" />
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Copyright</label>
                                  <textarea className="gov-form-textarea" id="cfg-copyright" defaultValue="TVK TIRUCHENGODU MLA © 2026. All Rights Reserved."></textarea>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Preloader Status</label>
                                  <select className="gov-form-select" id="cfg-preloader-status" defaultValue="Enable">
                                    <option value="Enable">Enable</option>
                                    <option value="Disable">Disable</option>
                                  </select>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Fixed Date</label>
                                  <div className="settings-toggle-container">
                                    <button type="button" className="gov-btn gov-btn-reset" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', background: '#ef4444', color: '#fff', border: 'none' }} id="cfg-fixed-date">Disable</button>
                                  </div>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Favicon</label>
                                  <div className="gov-upload-zone" onClick={() => document.getElementById('file-favicon').click()} style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <img src="/images/tvklogo.png" alt="Favicon" style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                                      <div className="gov-btn gov-btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>Choose File</div>
                                    </div>
                                    <input type="file" id="file-favicon" style={{ display: 'none' }} accept="image/*" />
                                  </div>
                                  <div className="gov-upload-hint" style={{ marginTop: '0.5rem' }}>Recommended pixel (60 X 60)</div>
                                </div>
                              </div>
                              
                              {/* Column 2 */}
                              <div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Email Address<span className="required">*</span></label>
                                  <input type="email" className="gov-form-input" id="cfg-email" defaultValue="tiruchengodu.mla@tvk.org.in" required />
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Footer Text<span className="required">*</span></label>
                                  <input type="text" className="gov-form-input" id="cfg-footer-text" defaultValue="TVK Tiruchengodu MLA" required />
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Direction</label>
                                  <input type="text" className="gov-form-input" id="cfg-direction" defaultValue="LTR" />
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Timezone<span className="required">*</span></label>
                                  <input type="text" className="gov-form-input" id="cfg-timezone" defaultValue="Asia/Kolkata" />
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">News Ticker Status</label>
                                  <select className="gov-form-select" id="cfg-news-ticker-status" defaultValue="Enable">
                                    <option value="Enable">Enable</option>
                                    <option value="Disable">Disable</option>
                                  </select>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Speed Optimization</label>
                                  <select className="gov-form-select" id="cfg-speed-optimization" defaultValue="Yes">
                                    <option value="Yes">Yes</option>
                                    <option value="No">No</option>
                                  </select>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Login Image</label>
                                  <div className="gov-upload-zone" onClick={() => document.getElementById('file-login-image').click()} style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <img src="/images/tvklogo.png" alt="Login" style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                                      <div className="gov-btn gov-btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>Choose File</div>
                                    </div>
                                    <input type="file" id="file-login-image" style={{ display: 'none' }} accept="image/*" />
                                  </div>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Breaking News Limit<span className="required">*</span></label>
                                  <input type="number" className="gov-form-input" id="cfg-breaking-news-limit" defaultValue="5" required />
                                </div>
                              </div>

                              {/* Column 3 */}
                              <div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Logo</label>
                                  <div className="gov-upload-zone" onClick={() => document.getElementById('file-logo').click()} style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <img src="/images/tvklogo.png" alt="Logo" style={{ width: 'auto', height: '30px' }} />
                                      <div className="gov-btn gov-btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>Choose File</div>
                                    </div>
                                    <input type="file" id="file-logo" style={{ display: 'none' }} accept="image/*" />
                                  </div>
                                  <div className="gov-upload-hint" style={{ marginTop: '0.5rem' }}>Recommended pixel (135 X 45)</div>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Sidebar Logo</label>
                                  <div className="gov-upload-zone" onClick={() => document.getElementById('file-sidebar-logo').click()} style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <img src="/images/tvklogo.png" alt="Sidebar Logo" style={{ width: 'auto', height: '30px' }} />
                                      <div className="gov-btn gov-btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>Choose File</div>
                                    </div>
                                    <input type="file" id="file-sidebar-logo" style={{ display: 'none' }} accept="image/*" />
                                  </div>
                                  <div className="gov-upload-hint" style={{ marginTop: '0.5rem' }}>Recommended pixel (150 X 45)</div>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Footer Logo</label>
                                  <div className="gov-upload-zone" onClick={() => document.getElementById('file-footer-logo').click()} style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <img src="/images/tvklogo.png" alt="Footer Logo" style={{ width: 'auto', height: '30px' }} />
                                      <div className="gov-btn gov-btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>Choose File</div>
                                    </div>
                                    <input type="file" id="file-footer-logo" style={{ display: 'none' }} accept="image/*" />
                                  </div>
                                  <div className="gov-upload-hint" style={{ marginTop: '0.5rem' }}>Recommended pixel (150 X 45)</div>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">App Logo</label>
                                  <div className="gov-upload-zone" onClick={() => document.getElementById('file-app-logo').click()} style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <img src="/images/tvklogo.png" alt="App Logo" style={{ width: 'auto', height: '30px' }} />
                                      <div className="gov-btn gov-btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>Choose File</div>
                                    </div>
                                    <input type="file" id="file-app-logo" style={{ display: 'none' }} accept="image/*" />
                                  </div>
                                  <div className="gov-upload-hint" style={{ marginTop: '0.5rem' }}>Recommended pixel (150 X 45)</div>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Mobile Menu Image</label>
                                  <div className="gov-upload-zone" onClick={() => document.getElementById('file-mobile-menu').click()} style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <img src="/images/tvklogo.png" alt="Mobile Menu" style={{ width: 'auto', height: '30px' }} />
                                      <div className="gov-btn gov-btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>Choose File</div>
                                    </div>
                                    <input type="file" id="file-mobile-menu" style={{ display: 'none' }} accept="image/*" />
                                  </div>
                                  <div className="gov-upload-hint" style={{ marginTop: '0.5rem' }}>Recommended pixel (150 X 45)</div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {settingsTab === 'mla' && (
                          <>
                            <div className="gov-settings-card">
                              <div className="gov-settings-card-title" style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>MLA Profile Details</div>
                              
                              <div className="gov-form-grid">
                                {/* Left Column (English + Age) */}
                                <div>
                                  <div className="gov-form-group">
                                    <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>MLA Profile Name (English)</label>
                                    <input type="text" className="gov-form-input" defaultValue="Dr. K. G. Arunraj" />
                                  </div>
                                  <div className="gov-form-group">
                                    <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>MLA Office Title Subtitle (English)</label>
                                    <input type="text" className="gov-form-input" defaultValue="Minister for Commercial Taxes & Registration & Tiruchengodu MLA" />
                                  </div>
                                  <div className="gov-form-group">
                                    <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>MLA Father Name (English)</label>
                                    <input type="text" className="gov-form-input" defaultValue="Late K. P. Ganesan" />
                                  </div>
                                  <div className="gov-form-group">
                                    <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>MLA Age</label>
                                    <input type="text" className="gov-form-input" defaultValue="46" />
                                  </div>
                                </div>

                                {/* Right Column (Tamil + Phone) */}
                                <div>
                                  <div className="gov-form-group">
                                    <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>MLA Profile Name (Tamil)</label>
                                    <input type="text" className="gov-form-input" defaultValue="டாக்டர் கே. ஜி. அருண்ராஜ்" />
                                  </div>
                                  <div className="gov-form-group">
                                    <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>MLA Office Title Subtitle (Tamil)</label>
                                    <input type="text" className="gov-form-input" defaultValue="வணிகவரி மற்றும் பதிவுத் துறை அமைச்சர் & திருச்செங்கோடு சட்டமன்ற உறுப்பினர்" />
                                  </div>
                                  <div className="gov-form-group">
                                    <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>MLA Father Name (Tamil)</label>
                                    <input type="text" className="gov-form-input" defaultValue="மறைந்த கே. பி. கணேசன்" />
                                  </div>
                                  <div className="gov-form-group">
                                    <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>Constituency Office Phone Helpline</label>
                                    <input type="text" className="gov-form-input" defaultValue="+91 4288 255555" />
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="gov-settings-card" style={{ marginTop: '2rem' }}>
                              <div className="gov-settings-card-title" style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>MLA Photo Upload</div>
                              
                              <div className="gov-form-grid">
                                <div>
                                  <div className="gov-form-group">
                                    <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>Upload New Photo</label>
                                    <div className="gov-upload-zone" onClick={() => document.getElementById('file-mla-photo-new').click()}>
                                      <i className="fas fa-cloud-upload-alt gov-upload-icon"></i>
                                      <div className="gov-upload-text">Drag & Drop or Click to Upload</div>
                                      <div className="gov-upload-hint">Supported formats: PNG, JPG, WEBP (Max 2MB)</div>
                                      <input type="file" id="file-mla-photo-new" style={{ display: 'none' }} accept="image/*" />
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <div className="gov-form-group">
                                    <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>Current Photo</label>
                                    <div style={{ padding: '1.5rem', border: '1px solid var(--border-color)', borderRadius: '8px', background: '#F8FAFC', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                      <img src="/images/arunraj.png" alt="MLA" style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary)', boxShadow: 'var(--shadow-sm)' }} />
                                      <div>
                                        <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '1.1rem' }}>arunraj.png</div>
                                        <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '0.5rem' }}>142 KB • Uploaded today</div>
                                        <button className="gov-btn gov-btn-reset" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}><i className="fas fa-trash"></i> Remove Photo</button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </>
                        )}

                        {settingsTab === 'users' && (
                          <div className="gov-settings-card">
                            <div className="gov-settings-card-title">User Management</div>
                            <div className="gov-settings-card-subtitle">Manage administrative users, roles, and access controls.</div>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.9rem', color: '#475569' }}>Show</span>
                                <select className="gov-form-select" style={{ width: 'auto', padding: '0.4rem 2rem 0.4rem 1rem' }}>
                                  <option>10</option>
                                  <option>25</option>
                                  <option>50</option>
                                </select>
                                <span style={{ fontSize: '0.9rem', color: '#475569' }}>entries</span>
                              </div>
                              <input type="text" className="gov-form-input" placeholder="Search users..." style={{ width: '250px' }} />
                            </div>

                            <div style={{ overflowX: 'auto' }}>
                              <table className="gov-table">
                                <thead>
                                  <tr>
                                    <th>Avatar</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Last Login</th>
                                    <th>Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  <tr>
                                    <td><img src="/images/tvklogo.png" alt="Avatar" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} /></td>
                                    <td style={{ fontWeight: 600 }}>Admin</td>
                                    <td>admin@tvktiruchengodu.in</td>
                                    <td><span style={{ background: '#f1f5f9', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>Super Admin</span></td>
                                    <td><span className="gov-status-badge gov-status-active">Active</span></td>
                                    <td style={{ fontSize: '0.85rem', color: '#64748b' }}>Today, 10:45 AM</td>
                                    <td>
                                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button type="button" className="gov-btn gov-btn-secondary" style={{ padding: '0.3rem 0.6rem' }}><i className="fas fa-edit"></i></button>
                                        <button type="button" className="gov-btn gov-btn-reset" style={{ padding: '0.3rem 0.6rem' }}><i className="fas fa-trash"></i></button>
                                      </div>
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', color: '#64748b', fontSize: '0.9rem', flexWrap: 'wrap', gap: '1rem' }}>
                              <div>Showing 1 to 1 of 1 entries</div>
                              <div style={{ display: 'flex', gap: '0.25rem' }}>
                                <button type="button" className="gov-btn gov-btn-secondary" disabled>Previous</button>
                                <button type="button" className="gov-btn gov-btn-primary">1</button>
                                <button type="button" className="gov-btn gov-btn-secondary" disabled>Next</button>
                              </div>
                            </div>
                          </div>
                        )}

                        {settingsTab === 'language' && (
                          <div className="gov-settings-card">
                            <div className="gov-settings-card-title">Language & Localization</div>
                            <div className="gov-settings-card-subtitle">Configure regional settings, formatting, and translations.</div>
                            
                            <div className="gov-form-grid">
                              <div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Default System Language</label>
                                  <select className="gov-form-select">
                                    <option value="en">English (US)</option>
                                    <option value="ta">Tamil (India)</option>
                                  </select>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Date Format</label>
                                  <select className="gov-form-select">
                                    <option value="Y-m-d">YYYY-MM-DD (2024-05-18)</option>
                                    <option value="d/m/Y">DD/MM/YYYY (18/05/2024)</option>
                                    <option value="F j, Y">Month DD, YYYY (May 18, 2024)</option>
                                  </select>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Time Format</label>
                                  <select className="gov-form-select">
                                    <option value="12">12-hour (02:30 PM)</option>
                                    <option value="24">24-hour (14:30)</option>
                                  </select>
                                </div>
                              </div>
                              <div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Timezone</label>
                                  <select className="gov-form-select">
                                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                                    <option value="UTC">UTC</option>
                                  </select>
                                </div>
                                <div className="gov-form-group">
                                  <label className="gov-form-label">Text Direction</label>
                                  <select className="gov-form-select">
                                    <option value="ltr">Left to Right (LTR)</option>
                                    <option value="rtl">Right to Left (RTL)</option>
                                  </select>
                                </div>
                                <div className="gov-toggle-row">
                                  <div>
                                    <div style={{ fontWeight: 600, color: '#334155', fontSize: '0.9rem' }}>Show Language Selector</div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Allow visitors to switch languages</div>
                                  </div>
                                  <label className="gov-toggle">
                                    <input type="checkbox" defaultChecked />
                                    <span className="gov-toggle-slider"></span>
                                  </label>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Fallback for other tabs */}
                        {!['application', 'mla', 'users', 'language'].includes(settingsTab) && (
                          <div className="gov-settings-card">
                            <div className="gov-settings-card-title" style={{ textTransform: 'capitalize' }}>{settingsTab} Configuration</div>
                            <div className="gov-settings-card-subtitle">Manage advanced settings for this module.</div>
                            <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                              <i className="fas fa-tools" style={{ fontSize: '3.5rem', marginBottom: '1.5rem', color: '#cbd5e1' }}></i>
                              <h4 style={{ fontSize: '1.2rem', color: '#334155', marginBottom: '0.5rem' }}>Module Active</h4>
                              <p>This configuration tab is mapped correctly and will render its inputs.</p>
                            </div>
                          </div>
                        )}

                        {/* Global Action Buttons */}
                        <div className="gov-action-bar">
                          <button type="button" className="gov-btn gov-btn-reset">Reset</button>
                          <button type="button" className="gov-btn gov-btn-secondary">Cancel</button>
                          <button type="button" className="gov-btn gov-btn-secondary">Preview</button>
                          <button type="submit" className="gov-btn gov-btn-primary">Save Changes</button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              )}
              {activePanel === 'dashboard' && (
                <div className="admin-panel active">
                  <div className="panel-header">
                    <h3>Dashboard Overview</h3>
                  </div>
                  <div className="dashboard-stats-grid">
                    <div className="stat-card card-total-posts">
                      <div className="stat-card-icon"><i className="far fa-newspaper"></i></div>
                      <div className="stat-card-details">
                        <p>Total Posts</p>
                        <h4>{data.news.length}</h4>
                      </div>
                    </div>
                    <div className="stat-card card-total-comments">
                      <div className="stat-card-icon"><i className="fas fa-video"></i></div>
                      <div className="stat-card-details">
                        <p>Total Videos</p>
                        <h4>{data.videos.length}</h4>
                      </div>
                    </div>
                    <div className="stat-card card-total-subscribers">
                      <div className="stat-card-icon"><i className="fas fa-network-wired"></i></div>
                      <div className="stat-card-details">
                        <p>Total Subscribers</p>
                        <h4>{data.subscribers ? data.subscribers.length : 0}</h4>
                      </div>
                    </div>
                    <div className="stat-card card-total-users">
                      <div className="stat-card-icon"><i className="fas fa-images"></i></div>
                      <div className="stat-card-details">
                        <p>Total Photos</p>
                        <h4>{data.gallery.length}</h4>
                      </div>
                    </div>
                    <div className="stat-card card-today-posts">
                      <div className="stat-card-icon"><i className="far fa-calendar-plus"></i></div>
                      <div className="stat-card-details">
                        <p>Today Posts</p>
                        <h4>0</h4>
                      </div>
                    </div>
                    <div className="stat-card card-today-comments">
                      <div className="stat-card-icon"><i className="far fa-comment-dots"></i></div>
                      <div className="stat-card-details">
                        <p>Today Comments</p>
                        <h4>0</h4>
                      </div>
                    </div>
                    <div className="stat-card card-today-subscribers">
                      <div className="stat-card-icon"><i className="fas fa-network-wired"></i></div>
                      <div className="stat-card-details">
                        <p>Today Subscribers</p>
                        <h4>0</h4>
                      </div>
                    </div>
                    <div className="stat-card card-total-reporters">
                      <div className="stat-card-icon"><i className="fas fa-file-invoice"></i></div>
                      <div className="stat-card-details">
                        <p>Total Reporters</p>
                        <h4>{data.grievances.length}</h4>
                      </div>
                    </div>
                  </div>

                  <div className="dashboard-lists-grid">
                    {/* Column 1: Latest Posts */}
                    <div className="list-card">
                      <div className="list-card-header">
                        <h5>Latest Posts</h5>
                      </div>
                      <div className="table-filters-row">
                        <div className="entries-select-wrapper">
                          Show <select className="entries-select" defaultValue="10"><option value="5">5</option><option value="10">10</option><option value="25">25</option></select> entries
                        </div>
                        <div className="table-search-wrapper">
                          Search: <input type="text" className="table-search-input" placeholder="Type to filter..." />
                        </div>
                      </div>
                      <div className="table-container">
                        <table className="admin-table">
                          <thead>
                            <tr>
                              <th>Image <span className="sort-icon"><i className="fas fa-sort"></i></span></th>
                              <th>Title <span className="sort-icon"><i className="fas fa-sort"></i></span></th>
                              <th>Category <span className="sort-icon"><i className="fas fa-sort"></i></span></th>
                              <th>Reporter <span className="sort-icon"><i className="fas fa-sort"></i></span></th>
                              <th>Read <span className="sort-icon"><i className="fas fa-sort"></i></span></th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.news.slice(0, 5).map(item => {
                              let bg = '#f1f5f9', color = '#475569';
                              switch(item.category) {
                                case 'Official Events': bg = '#e0e7ff'; color = '#3730a3'; break;
                                case 'Greetings & Wishes': bg = '#fce7f3'; color = '#9d174d'; break;
                                case 'Constituency Work': bg = '#dcfce7'; color = '#166534'; break;
                                case 'Press Releases': bg = '#fef3c7'; color = '#b45309'; break;
                                case 'Welfare Activities': bg = '#e0f2fe'; color = '#075985'; break;
                                case 'Party Activities': bg = '#ffedd5'; color = '#c2410c'; break;
                              }
                              return (
                                <tr key={item.id}>
                                  <td>
                                    <img src={item.image_url || '/images/default-news.jpg'} alt="thumb" className="table-thumb" />
                                  </td>
                                  <td>
                                    <a href="#" className="table-title-link">{(item.title_en || item.title_ta || '').substring(0, 40)}...</a>
                                  </td>
                                  <td>
                                    <span className="status-pill" style={{ backgroundColor: bg, color: color }}>
                                      {item.category}
                                    </span>
                                  </td>
                                  <td>{item.reporter || 'Admin'}</td>
                                  <td style={{ fontWeight: 600 }}>{item.views || Math.floor(Math.random() * 500) + 100}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      <div className="table-footer">
                        <div>Showing 1 to {Math.min(5, data.news.length)} of {data.news.length} entries</div>
                        <div className="pagination">
                          <button className="page-btn disabled">Previous</button>
                          <button className="page-btn active">1</button>
                          <button className="page-btn disabled">Next</button>
                        </div>
                      </div>
                    </div>

                    {/* Column 2: Recent Posts */}
                    <div className="list-card">
                      <div className="list-card-header">
                        <h5>Recent Posts</h5>
                      </div>
                      <div className="table-filters-row">
                        <div className="entries-select-wrapper">
                          Show <select className="entries-select" defaultValue="10"><option value="5">5</option><option value="10">10</option><option value="25">25</option></select> entries
                        </div>
                        <div className="table-search-wrapper">
                          Search: <input type="text" className="table-search-input" placeholder="Type to filter..." />
                        </div>
                      </div>
                      <div className="table-container">
                        <table className="admin-table">
                          <thead>
                            <tr>
                              <th>Image <span className="sort-icon"><i className="fas fa-sort"></i></span></th>
                              <th>Title <span className="sort-icon"><i className="fas fa-sort"></i></span></th>
                              <th>Category <span className="sort-icon"><i className="fas fa-sort"></i></span></th>
                              <th>Reporter <span className="sort-icon"><i className="fas fa-sort"></i></span></th>
                              <th>Read <span className="sort-icon"><i className="fas fa-sort"></i></span></th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.news.slice(5, 10).length > 0 ? data.news.slice(5, 10).map(item => {
                              let bg = '#f1f5f9', color = '#475569';
                              switch(item.category) {
                                case 'Official Events': bg = '#e0e7ff'; color = '#3730a3'; break;
                                case 'Greetings & Wishes': bg = '#fce7f3'; color = '#9d174d'; break;
                                case 'Constituency Work': bg = '#dcfce7'; color = '#166534'; break;
                                case 'Press Releases': bg = '#fef3c7'; color = '#b45309'; break;
                                case 'Welfare Activities': bg = '#e0f2fe'; color = '#075985'; break;
                                case 'Party Activities': bg = '#ffedd5'; color = '#c2410c'; break;
                              }
                              return (
                                <tr key={item.id}>
                                  <td>
                                    <img src={item.image_url || '/images/default-news.jpg'} alt="thumb" className="table-thumb" />
                                  </td>
                                  <td>
                                    <a href="#" className="table-title-link">{(item.title_en || item.title_ta || '').substring(0, 40)}...</a>
                                  </td>
                                  <td>
                                    <span className="status-pill" style={{ backgroundColor: bg, color: color }}>
                                      {item.category}
                                    </span>
                                  </td>
                                  <td>{item.reporter || 'Admin'}</td>
                                  <td style={{ fontWeight: 600 }}>{item.views || Math.floor(Math.random() * 500) + 100}</td>
                                </tr>
                              );
                            }) : data.news.slice(0, 5).map(item => {
                              // Fallback if not enough posts
                              let bg = '#f1f5f9', color = '#475569';
                              switch(item.category) {
                                case 'Official Events': bg = '#e0e7ff'; color = '#3730a3'; break;
                                case 'Greetings & Wishes': bg = '#fce7f3'; color = '#9d174d'; break;
                                case 'Constituency Work': bg = '#dcfce7'; color = '#166534'; break;
                                case 'Press Releases': bg = '#fef3c7'; color = '#b45309'; break;
                                case 'Welfare Activities': bg = '#e0f2fe'; color = '#075985'; break;
                                case 'Party Activities': bg = '#ffedd5'; color = '#c2410c'; break;
                              }
                              return (
                                <tr key={item.id + '_recent'}>
                                  <td>
                                    <img src={item.image_url || '/images/default-news.jpg'} alt="thumb" className="table-thumb" />
                                  </td>
                                  <td>
                                    <a href="#" className="table-title-link">{(item.title_en || item.title_ta || '').substring(0, 40)}...</a>
                                  </td>
                                  <td>
                                    <span className="status-pill" style={{ backgroundColor: bg, color: color }}>
                                      {item.category}
                                    </span>
                                  </td>
                                  <td>{item.reporter || 'Admin'}</td>
                                  <td style={{ fontWeight: 600 }}>{item.views || Math.floor(Math.random() * 500) + 100}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      <div className="table-footer">
                        <div>Showing 1 to {Math.min(5, data.news.length)} of {data.news.length} entries</div>
                        <div className="pagination">
                          <button className="page-btn disabled">Previous</button>
                          <button className="page-btn active">1</button>
                          <button className="page-btn disabled">Next</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activePanel === 'news-list' && (
                <div className="admin-panel active" id="news-panel">
                  <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0 }}>Post list</h3>
                    <button type="button" className="btn btn-filter" id="news-filter-btn" style={{ backgroundColor: '#7A0C1A', color: '#F1C40F', border: '1px solid #F1C40F', padding: '0.5rem 1rem', borderRadius: '4px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                      <i className="fas fa-filter"></i> Filter
                    </button>
                  </div>

                  <div className="card-block" style={{ padding: '1.5rem', marginTop: '1rem' }}>
                    {/* Controls row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                      {/* Left: Show entries */}
                      <div style={{ fontSize: '0.9rem', color: '#475569', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        Show 
                        <select className="entries-select" id="news-list-length" defaultValue="10" style={{ padding: '0.35rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.9rem' }}>
                          <option value="5">5</option>
                          <option value="10">10</option>
                          <option value="25">25</option>
                          <option value="50">50</option>
                          <option value="100">100</option>
                          <option value="999999">All</option>
                        </select>
                        entries
                      </div>

                      {/* Middle: Export buttons (CSV/Excel) */}
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button type="button" className="btn" style={{ backgroundColor: '#1e3a8a', color: '#fff', border: 'none', padding: '0.4rem 0.85rem', borderRadius: '4px', fontSize: '0.85rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }} onClick={() => alert('Exporting as CSV...')}>
                          <i className="fas fa-file-csv"></i> CSV
                        </button>
                        <button type="button" className="btn" style={{ backgroundColor: '#16a34a', color: '#fff', border: 'none', padding: '0.4rem 0.85rem', borderRadius: '4px', fontSize: '0.85rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }} onClick={() => alert('Exporting as Excel...')}>
                          <i className="fas fa-file-excel"></i> Excel
                        </button>
                      </div>

                      {/* Right: Search */}
                      <div style={{ fontSize: '0.9rem', color: '#475569', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        Search:
                        <input type="text" className="table-search-input" id="news-list-search" placeholder="Search post title..." style={{ padding: '0.4rem 0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.9rem', width: '220px' }} />
                      </div>
                    </div>

                    {/* Table Container */}
                    <div className="table-container">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th style={{ width: '50px', textAlign: 'center' }}>Sl</th>
                            <th style={{ width: '100px' }}>Image</th>
                            <th>Title</th>
                            <th>Category</th>
                            <th>Sub category</th>
                            <th>Hit</th>
                            <th>Post by</th>
                            <th>Release date</th>
                            <th>Post date</th>
                            <th>Language</th>
                            <th>Status</th>
                            <th style={{ width: '150px', textAlign: 'center' }}>Action</th>
                          </tr>
                        </thead>
                        <tbody id="news-table-body" style={{ fontSize: '0.9rem' }}>
                          {data.news.map((item, idx) => (
                            <tr key={item.id}>
                              <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                              <td><img src={item.image_url || '/images/default-news.jpg'} style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4 }} alt="" /></td>
                              <td style={{ fontWeight: 600 }}>{(item.title_ta || item.title_en || '').substring(0, 40)}...</td>
                              <td><span style={{ background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem' }}>{item.category}</span></td>
                              <td>—</td>
                              <td>{item.views || Math.floor(Math.random() * 500)}</td>
                              <td>{item.reporter || 'Admin'}</td>
                              <td>{fmt(item.date || item.created_at)}</td>
                              <td>{fmt(item.created_at || item.date)}</td>
                              <td>{item.title_ta ? 'Tamil' : 'English'}</td>
                              <td><span style={{ color: '#10b981', fontWeight: 600 }}>Published</span></td>
                              <td>
                                <div style={{ display: 'flex', gap: '0.3rem', justifyContent: 'center' }}>
                                  <button onClick={() => alert('Edit post functionality coming soon')} className="btn" style={{ background: '#f1f5f9', color: '#334155', border: 'none', padding: '0.3rem 0.5rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem' }}>
                                    <i className="fas fa-edit"></i>
                                  </button>
                                  <button onClick={() => handleDelete('news', item.id)} className="btn btn-danger" style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem' }}>
                                    <i className="fas fa-trash"></i>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Footer of Table */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem' }}>
                      <div id="news-list-info" style={{ fontSize: '0.9rem', color: '#64748b' }}>Showing 1 to {Math.min(10, data.news.length)} of {data.news.length} entries</div>
                      <div className="pagination" id="news-list-pagination">
                        <button className="page-btn disabled">Previous</button>
                        <button className="page-btn active">1</button>
                        <button className="page-btn disabled">Next</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activePanel.startsWith('news-') && activePanel !== 'news-add' && activePanel !== 'news-list' && (
                <div className="admin-panel active">
                  <div className="panel-header">
                    <h3>{activePanel.replace('news-', '')}</h3>
                  </div>
                  <div className="card-block">
                    <div className="card-block-title">Filtered Post Catalog</div>
                    <div className="table-container">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Title (English) <i className="fas fa-sort sort-icon"></i></th>
                            <th>Category <i className="fas fa-sort sort-icon"></i></th>
                            <th>Date <i className="fas fa-sort sort-icon"></i></th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.news
                            .filter(item => {
                              if (activePanel === 'news-breaking') return item.is_breaking;
                              if (activePanel === 'news-trending') return item.is_trending;
                              return item.category === activePanel.replace('news-', '');
                            })
                            .map(item => (
                            <tr key={item.id}>
                              <td style={{ fontWeight: 600 }}>{(item.title_ta || item.title_en || '').substring(0, 60)}</td>
                              <td><span style={{ background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem' }}>{item.category}</span></td>
                              <td>{fmt(item.date || item.created_at)}</td>
                              <td>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  <button onClick={() => alert('Edit post functionality coming soon')} className="btn" style={{ background: '#f1f5f9', color: '#334155', border: 'none', padding: '0.3rem 0.6rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <i className="fas fa-edit"></i> Edit
                                  </button>
                                  <button onClick={() => handleDelete('news', item.id)} className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                    <i className="fas fa-trash"></i> Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {activePanel === 'video-add' && (
                <div className="admin-panel active">
                  <div className="panel-header">
                    <h3>Add Video Post</h3>
                    <i className="fas fa-video" style={{ color: 'var(--primary)' }}></i>
                  </div>
                  
                  <div style={{ width: '100%', maxWidth: 900, margin: '0 auto' }}>
                    <div className="card-block">
                      <div className="card-block-title">
                        <div><i className="fas fa-video" style={{ color: 'var(--primary)', marginRight: 8 }}></i> Video Posts Management</div>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Upload and manage YouTube, Instagram, Facebook, or uploaded videos for the public website.</p>
                      
                      <form onSubmit={handleSaveVideo}>
                        <h5 style={{ marginBottom: '1rem', color: 'var(--primary)', fontSize: '1.1rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Section 1: Video Information</h5>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                          <div className="form-group">
                            <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>VIDEO URL (YOUTUBE, INSTA, FB)</label>
                            <input type="text" className="form-input" style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: 4 }} placeholder="e.g. https://www..." value={videoForm.video_url} onChange={e => setVideoForm({...videoForm, video_url: e.target.value})} />
                          </div>
                          <div className="form-group">
                            <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>VIDEO TITLE (ENGLISH)</label>
                            <input type="text" className="form-input" style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: 4 }} placeholder="Enter English Title" required value={videoForm.title_en} onChange={e => setVideoForm({...videoForm, title_en: e.target.value})} />
                          </div>
                          <div className="form-group">
                            <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>VIDEO TITLE (TAMIL)</label>
                            <input type="text" className="form-input" style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: 4 }} placeholder="Enter Tamil Title" value={videoForm.title_ta} onChange={e => setVideoForm({...videoForm, title_ta: e.target.value})} />
                          </div>
                        </div>

                        <h5 style={{ marginBottom: '1rem', color: 'var(--primary)', fontSize: '1.1rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Section 2: Thumbnail Upload</h5>
                        <div style={{ marginBottom: '2rem' }}>
                          <div style={{ border: '2px dashed #cbd5e1', borderRadius: 8, padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: thumbFile ? '#f0fdf4' : '#fafafa', transition: 'all 0.2s' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <div style={{ width: 60, height: 60, background: thumbFile ? '#dcfce7' : '#f8fafc', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                                {thumbFile ? <img src={URL.createObjectURL(thumbFile)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="thumb" /> : <i className="fas fa-cloud-upload-alt" style={{ color: '#94a3b8', fontSize: '1.5rem' }}></i>}
                              </div>
                              <div>
                                <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' }}>{thumbFile ? thumbFile.name : 'No thumbnail selected'}</div>
                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{thumbFile ? (thumbFile.size / 1024).toFixed(2) + ' KB' : 'Accepted: JPG, PNG, WEBP • Max 5MB'}</div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <label style={{ background: 'var(--primary)', color: '#fff', padding: '0.5rem 1.2rem', borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem', transition: 'opacity 0.2s' }}>
                                <i className="fas fa-upload"></i>
                                {thumbFile ? 'CHANGE' : 'UPLOAD'}
                                <input type="file" style={{ display: 'none' }} accept="image/*" onChange={e => setThumbFile(e.target.files[0])} />
                              </label>
                              {thumbFile && (
                                <button type="button" onClick={() => setThumbFile(null)} style={{ background: '#fee2e2', color: '#ef4444', border: 'none', padding: '0.5rem 1rem', borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}><i className="fas fa-trash"></i> REMOVE</button>
                              )}
                            </div>
                          </div>
                          <div style={{ marginTop: '0.5rem' }}>
                            <input type="text" className="form-input" style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: 4, fontSize: '0.85rem' }} placeholder="Or paste Image URL instead" value={videoForm.thumbnail_url} onChange={e => setVideoForm({...videoForm, thumbnail_url: e.target.value})} />
                          </div>
                        </div>

                        <h5 style={{ marginBottom: '1rem', color: 'var(--primary)', fontSize: '1.1rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Section 3: Local Video Upload</h5>
                        <div style={{ marginBottom: '2rem' }}>
                          <div style={{ border: '2px dashed #cbd5e1', borderRadius: 8, padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: videoFile ? '#f0fdf4' : '#fafafa', transition: 'all 0.2s' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <div style={{ width: 60, height: 60, background: videoFile ? '#dcfce7' : '#1e293b', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <i className={`fas ${videoFile ? 'fa-check-circle' : 'fa-film'}`} style={{ color: videoFile ? '#16a34a' : '#fff', fontSize: '1.5rem' }}></i>
                              </div>
                              <div>
                                <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' }}>{videoFile ? videoFile.name : 'No video selected'}</div>
                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{videoFile ? (videoFile.size / 1024 / 1024).toFixed(2) + ' MB' : 'Accepted: MP4, WEBM, MOV • Max 50MB'}</div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <label style={{ background: 'var(--primary)', color: '#fff', padding: '0.5rem 1.2rem', borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem', transition: 'opacity 0.2s' }}>
                                <i className="fas fa-upload"></i>
                                {videoFile ? 'CHANGE' : 'UPLOAD VIDEO'}
                                <input type="file" style={{ display: 'none' }} accept="video/*" onChange={e => setVideoFile(e.target.files[0])} />
                              </label>
                              {videoFile && (
                                <button type="button" onClick={() => setVideoFile(null)} style={{ background: '#fee2e2', color: '#ef4444', border: 'none', padding: '0.5rem 1rem', borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}><i className="fas fa-trash"></i> REMOVE</button>
                              )}
                            </div>
                          </div>
                          {uploadProgress > 0 && (
                            <div style={{ marginTop: '0.75rem' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Uploading...</span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700 }}>{uploadProgress}%</span>
                              </div>
                              <div style={{ background: '#f1f5f9', borderRadius: 8, height: 10, overflow: 'hidden' }}>
                                <div style={{ height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--secondary))', width: `${uploadProgress}%`, transition: 'width 0.3s', borderRadius: 8 }}></div>
                              </div>
                            </div>
                          )}
                        </div>

                        <h5 style={{ marginBottom: '1rem', color: 'var(--primary)', fontSize: '1.1rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Section 4: Publication Options</h5>
                        <div style={{ marginBottom: '2rem' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                              <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>STATUS</label>
                              <select className="form-input" style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: 4 }}>
                                <option>Published</option>
                                <option>Draft</option>
                              </select>
                            </div>
                            <div className="form-group">
                              <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>VISIBILITY</label>
                              <select className="form-input" style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: 4 }}>
                                <option>Public</option>
                                <option>Private</option>
                              </select>
                            </div>
                            <div className="form-group" style={{ display: 'flex', alignItems: 'center', paddingTop: '1.5rem' }}>
                              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 500, fontSize: '0.9rem' }}>
                                <input type="checkbox" style={{ width: 18, height: 18, accentColor: 'var(--primary)' }} />
                                Mark as Featured Video
                              </label>
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                          <button type="button" onClick={() => setActivePanel('video-list')} style={{ background: '#fff', border: '1px solid #cbd5e1', padding: '0.5rem 1.5rem', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>CANCEL</button>
                          <button type="submit" disabled={isSaving} style={{ background: 'var(--primary)', color: '#fff', border: 'none', padding: '0.5rem 2rem', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
                            {isSaving ? 'SAVING...' : <><i className="fas fa-save" style={{ marginRight: 6 }}></i> SAVE VIDEO</>}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {activePanel === 'video-list' && (
                <div className="admin-panel active" id="video-list-panel">
                  <div className="panel-header">
                    <h3>Video Post List</h3>
                    <i className="fas fa-list" style={{ color: 'var(--primary)' }}></i>
                  </div>
                  
                  <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
                    <div className="card-block">
                      <div className="card-block-title">Video Playlist Catalog</div>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <div style={{ fontSize: '0.9rem', color: '#475569', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                          Show 
                          <select className="entries-select" id="video-list-length" defaultValue="10" style={{ padding: '0.35rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.9rem' }}>
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="25">25</option>
                            <option value="50">50</option>
                            <option value="100">100</option>
                            <option value="999999">All</option>
                          </select>
                          entries
                        </div>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                          <label style={{ fontSize: '0.9rem', color: '#475569' }}>Search:</label>
                          <input type="text" id="video-list-search" style={{ padding: '0.35rem 0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.9rem' }} placeholder="Search videos..." />
                        </div>
                      </div>

                      <div className="table-container">
                        <table className="admin-table">
                          <thead>
                            <tr>
                              <th>Thumbnail</th>
                              <th>Video Title (English)</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody id="videos-table-body">
                            {data.videos.map(item => (
                              <tr key={item.id}>
                                <td>
                                  <div style={{ width: '80px', height: '50px', background: '#f1f5f9', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {item.thumbnail_url ? <img src={item.thumbnail_url} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }} alt="" /> : <i className="fas fa-play" style={{ color: '#cbd5e1' }}></i>}
                                  </div>
                                </td>
                                <td>
                                  <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: '0.2rem' }}>{item.title_ta || item.title_en}</div>
                                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>URL: {item.video_url}</div>
                                </td>
                                <td>
                                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={() => {
                                      setVideoForm({ video_url: item.video_url || '', title_en: item.title_en || '', title_ta: item.title_ta || '', thumbnail_url: item.thumbnail_url || '' });
                                      setActivePanel('video-add');
                                    }} className="btn" style={{ background: '#f1f5f9', color: '#334155', border: 'none', padding: '0.4rem 0.6rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                      <i className="fas fa-edit"></i> Edit
                                    </button>
                                    <button onClick={() => handleDelete('videos', item.id)} style={{ background: '#fdf2f2', color: '#ef4444', border: 'none', padding: '0.4rem 0.6rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                      <i className="fas fa-trash"></i> Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <div id="video-list-info" style={{ fontSize: '0.9rem', color: '#64748b' }}>
                          Showing 1 to {Math.min(10, data.videos.length)} of {data.videos.length} entries
                        </div>
                        <div className="pagination-container" id="video-list-pagination" style={{ display: 'flex', gap: '0.25rem' }}>
                          <button className="page-btn disabled">Previous</button>
                          <button className="page-btn active">1</button>
                          <button className="page-btn disabled">Next</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activePanel === 'gallery-list' && (
                <div className="admin-panel active" id="gallery-panel">
                  <div className="panel-header">
                    <h3>Media Library</h3>
                    <i className="fas fa-photo-video" style={{ color: 'var(--primary)' }}></i>
                  </div>
                  
                  <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    
                    {/* Photo Upload Form */}
                    <div className="card-block">
                      <div className="card-block-title">Upload Photo</div>
                      <form id="gallery-form" onSubmit={(e) => { e.preventDefault(); alert('Media upload functionality coming soon'); }}>
                        <div className="form-group">
                          <label className="form-label">Photo Upload</label>
                          <input type="file" id="gallery-file" className="form-input" accept="image/*" />
                          <small id="gallery-file-label" style={{ display: 'block', marginTop: '0.5rem' }}>Select photo from local device [or Paste Ctrl+V here]</small>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Image URL (Optional fallback)</label>
                          <input type="url" id="gal-img-url" className="form-input" placeholder="https://..." />
                        </div>
                        <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Caption (English)</label>
                            <input type="text" id="gal-caption-en" className="form-input" />
                          </div>
                          <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Caption (Tamil)</label>
                            <input type="text" id="gal-caption-ta" className="form-input" />
                          </div>
                        </div>
                        <button type="submit" className="btn btn-primary"><i className="fas fa-upload"></i> Upload Photo</button>
                      </form>
                    </div>

                    {/* Photo List */}
                    <div className="card-block">
                      <div className="card-block-title">Photo List</div>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <div style={{ fontSize: '0.9rem', color: '#475569', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                          Show 
                          <select className="entries-select" id="gallery-list-length" defaultValue="10" style={{ padding: '0.35rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.9rem' }}>
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="25">25</option>
                            <option value="50">50</option>
                            <option value="100">100</option>
                            <option value="999999">All</option>
                          </select>
                          entries
                        </div>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                          <label style={{ fontSize: '0.9rem', color: '#475569' }}>Search:</label>
                          <input type="text" id="gallery-list-search" style={{ padding: '0.35rem 0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.9rem' }} placeholder="Search photos..." />
                        </div>
                      </div>

                      <div className="table-container">
                        <table className="admin-table">
                          <thead>
                            <tr>
                              <th>Photo</th>
                              <th>Caption</th>
                              <th>Date</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody id="gallery-table-body">
                            {data.gallery.map(item => (
                              <tr key={item.id}>
                                <td><img src={item.image_url} alt="img" style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 4 }} /></td>
                                <td>{item.caption_ta || item.caption_en}</td>
                                <td>{fmt(item.date || item.created_at)}</td>
                                <td>
                                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={() => alert('Edit media functionality coming soon')} className="btn" style={{ background: '#f1f5f9', color: '#334155', border: 'none', padding: '0.3rem 0.6rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                      <i className="fas fa-edit"></i> Edit
                                    </button>
                                    <button onClick={() => handleDelete('gallery', item.id)} className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                      <i className="fas fa-trash"></i> Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <div id="gallery-list-info" style={{ fontSize: '0.9rem', color: '#64748b' }}>
                          Showing 1 to {Math.min(10, data.gallery.length)} of {data.gallery.length} entries
                        </div>
                        <div className="pagination-container" id="gallery-list-pagination" style={{ display: 'flex', gap: '0.25rem' }}>
                          <button className="page-btn disabled">Previous</button>
                          <button className="page-btn active">1</button>
                          <button className="page-btn disabled">Next</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activePanel === 'grievances-list' && (
                <div className="admin-panel active" id="grievances-panel">
                  <div className="panel-header">
                    <h3>Constituency Petitions & Grievances Inbox</h3>
                    <i className="far fa-envelope-open" style={{ color: 'var(--primary)' }}></i>
                  </div>
                  
                  <div className="admin-grid-layout-full">
                    <div className="card-block">
                      <div className="card-block-title">Citizens Grievances Logbook</div>
                      <div className="table-container">
                        <table className="admin-table">
                          <thead>
                            <tr>
                              <th>Date / ID</th>
                              <th>Petitioner Details</th>
                              <th>Ward / Category</th>
                              <th>Issue Description</th>
                              <th>Status</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody id="grievances-table-body">
                            {data.grievances.map(item => (
                              <tr key={item.id}>
                                <td>
                                  <div style={{ fontWeight: 600, color: 'var(--primary)' }}>{item.id}</div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{fmt(item.date || item.created_at)}</div>
                                </td>
                                <td>
                                  <div style={{ fontWeight: 600, color: 'var(--text-color)' }}>{item.name}</div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.phone || 'No mobile'}</div>
                                </td>
                                <td>
                                  <div style={{ fontWeight: 600, color: 'var(--text-color)' }}>{item.ward || 'General'}</div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>{item.problem_type || 'General Issue'}</div>
                                </td>
                                <td style={{ maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {item.details || 'No description provided'}
                                </td>
                                <td>
                                  <span style={{ background: item.status === 'pending' ? '#fef3c7' : '#dcfce7', color: item.status === 'pending' ? '#b45309' : '#166534', padding: '0.3rem 0.6rem', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', border: item.status === 'pending' ? '1px solid #fde68a' : '1px solid #bbf7d0' }}>
                                    {item.status || 'Received'}
                                  </span>
                                </td>
                                <td>
                                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={() => setViewGrievance(item)} className="btn" style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #e2e8f0', padding: '0.4rem 0.6rem', borderRadius: 4, cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: 600 }}>
                                      <i className="fas fa-eye"></i> View
                                    </button>
                                    <button onClick={() => handleDelete('grievances', item.id)} className="btn btn-danger" style={{ background: '#fdf2f2', color: '#ef4444', border: '1px solid #fecaca', padding: '0.4rem 0.6rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem', borderRadius: 4, fontWeight: 600, cursor: 'pointer' }}>
                                      <i className="fas fa-trash"></i>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              
              {activePanel === 'layout' && (
                <div className="admin-panel active" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
                  <div className="panel-header" style={{ flexShrink: 0, marginBottom: 0 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <h3 style={{ margin: 0 }}>Visual Layout Editor</h3>
                      <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}>Customize and manage the homepage layout with a live preview.</p>
                    </div>
                  </div>

                  {/* Device Switcher & Top Action Bar */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', flexShrink: 0 }}>
                    <div className="device-switcher" style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-color)', padding: '0.25rem', borderRadius: '8px' }}>
                      <button onClick={() => setPreviewWidth('100%')} style={{ padding: '0.5rem 1rem', border: 'none', background: previewWidth === '100%' ? '#fff' : 'transparent', borderRadius: '6px', cursor: 'pointer', boxShadow: previewWidth === '100%' ? 'var(--shadow-sm)' : 'none', fontWeight: 600, color: previewWidth === '100%' ? 'var(--primary)' : 'var(--text-muted)' }}>
                        <i className="fas fa-desktop"></i> Desktop
                      </button>
                      <button onClick={() => setPreviewWidth('768px')} style={{ padding: '0.5rem 1rem', border: 'none', background: previewWidth === '768px' ? '#fff' : 'transparent', borderRadius: '6px', cursor: 'pointer', boxShadow: previewWidth === '768px' ? 'var(--shadow-sm)' : 'none', fontWeight: 600, color: previewWidth === '768px' ? 'var(--primary)' : 'var(--text-muted)' }}>
                        <i className="fas fa-tablet-alt"></i> Tablet
                      </button>
                      <button onClick={() => setPreviewWidth('375px')} style={{ padding: '0.5rem 1rem', border: 'none', background: previewWidth === '375px' ? '#fff' : 'transparent', borderRadius: '6px', cursor: 'pointer', boxShadow: previewWidth === '375px' ? 'var(--shadow-sm)' : 'none', fontWeight: 600, color: previewWidth === '375px' ? 'var(--primary)' : 'var(--text-muted)' }}>
                        <i className="fas fa-mobile-alt"></i> Mobile
                      </button>
                    </div>

                    <div className="action-bar" style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={undoLayout} disabled={layoutHistoryIndex === 0} style={{ padding: '0.5rem 1rem', border: '1px solid var(--border-color)', background: '#fff', borderRadius: '6px', cursor: layoutHistoryIndex === 0 ? 'not-allowed' : 'pointer', opacity: layoutHistoryIndex === 0 ? 0.5 : 1 }}>
                        <i className="fas fa-undo"></i> Undo
                      </button>
                      <button onClick={redoLayout} disabled={layoutHistoryIndex === layoutHistory.length - 1} style={{ padding: '0.5rem 1rem', border: '1px solid var(--border-color)', background: '#fff', borderRadius: '6px', cursor: layoutHistoryIndex === layoutHistory.length - 1 ? 'not-allowed' : 'pointer', opacity: layoutHistoryIndex === layoutHistory.length - 1 ? 0.5 : 1 }}>
                        <i className="fas fa-redo"></i> Redo
                      </button>
                      <button onClick={resetLayout} style={{ padding: '0.5rem 1rem', border: '1px solid var(--border-color)', background: '#fff', borderRadius: '6px', cursor: 'pointer', color: '#dc2626' }}>
                        <i className="fas fa-history"></i> Reset Layout
                      </button>
                      <button onClick={() => alert('Layout saved successfully!')} style={{ padding: '0.5rem 1rem', border: 'none', background: 'var(--primary)', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>
                        <i className="fas fa-save"></i> Save Layout
                      </button>
                    </div>
                  </div>

                  <div className="layout-editor-main" style={{ display: 'flex', flexGrow: 1, overflow: 'hidden', background: '#f8fafc' }}>
                    {/* Sidebar: Section Editor */}
                    <div className="layout-sidebar" style={{ width: '320px', background: '#fff', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', flexShrink: 0, padding: '1rem', overflowY: 'auto' }}>
                      <h4 style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: 'var(--text-color)' }}>Homepage Sections</h4>
                      <div className="sections-list" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {layoutItems.map((item, index) => (
                          <div key={item.id} className="section-drag-item" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', background: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: 'var(--shadow-sm)', opacity: item.visible ? 1 : 0.6, transition: 'all 0.2s ease' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <i className="fas fa-grip-vertical" style={{ color: 'var(--text-muted)', cursor: 'grab' }}></i>
                              <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{item.name}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <button onClick={() => moveLayoutItem(index, -1)} disabled={index === 0} style={{ padding: '0.25rem', border: 'none', background: 'transparent', cursor: index === 0 ? 'not-allowed' : 'pointer', color: 'var(--text-muted)' }} title="Move Up"><i className="fas fa-chevron-up"></i></button>
                              <button onClick={() => moveLayoutItem(index, 1)} disabled={index === layoutItems.length - 1} style={{ padding: '0.25rem', border: 'none', background: 'transparent', cursor: index === layoutItems.length - 1 ? 'not-allowed' : 'pointer', color: 'var(--text-muted)' }} title="Move Down"><i className="fas fa-chevron-down"></i></button>
                              <button onClick={() => toggleLayoutVisibility(index)} style={{ padding: '0.25rem', border: 'none', background: 'transparent', cursor: 'pointer', color: item.visible ? 'var(--primary)' : 'var(--text-muted)' }} title={item.visible ? 'Hide' : 'Show'}>
                                <i className={item.visible ? 'fas fa-eye' : 'fas fa-eye-slash'}></i>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Main Preview Area */}
                    <div className="layout-preview-area" style={{ flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: '2rem', overflowY: 'auto' }}>
                      <div className="preview-container" style={{ width: previewWidth, height: '100%', minHeight: '800px', background: '#fff', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', overflow: 'hidden', border: '1px solid var(--border-color)', transition: 'width 0.3s ease' }}>
                        <iframe src="/" style={{ width: '100%', height: '100%', border: 'none' }} title="Live Preview"></iframe>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activePanel === 'theme' && (
                <div className="admin-panel active" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', background: '#f4f6f9', padding: '1rem', borderRadius: '8px' }}>
                  <div className="panel-header" style={{ marginBottom: '0.5rem', borderBottom: 'none' }}>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e293b' }}>Theme Management</h3>
                    <p style={{ color: '#64748b', marginTop: '0.25rem', fontSize: '0.9rem' }}>Manage and customize the website appearance.</p>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: '1.5rem'
                  }}>
                    {THEMES.map((theme) => {
                      const isActive = activeThemeId === theme.id;
                      return (
                        <div 
                          key={theme.id}
                          onClick={() => setPreviewThemeId(theme.id)}
                          style={{
                            background: '#fff',
                            borderRadius: '16px',
                            border: isActive ? '2px solid #10b981' : (previewThemeId === theme.id ? `2px solid ${theme.primary}` : '1px solid #e2e8f0'),
                            padding: '1rem',
                            cursor: 'pointer',
                            boxShadow: isActive ? '0 4px 12px rgba(16, 185, 129, 0.2)' : '0 2px 8px rgba(0,0,0,0.04)',
                            transition: 'all 0.2s ease',
                            position: 'relative',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem'
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.08)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = isActive ? '0 4px 12px rgba(16, 185, 129, 0.2)' : '0 2px 8px rgba(0,0,0,0.04)'; }}
                        >
                          {isActive && (
                            <div style={{ position: 'absolute', top: '-10px', right: '-10px', background: '#10b981', color: '#fff', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(16, 185, 129, 0.4)' }}>
                              <i className="fas fa-check"></i>
                            </div>
                          )}
                          <div style={{ height: '120px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ height: '20px', background: theme.header }}></div>
                            <div style={{ height: '30px', background: theme.primary, display: 'flex', alignItems: 'center', padding: '0 0.5rem' }}>
                              <div style={{ width: '40%', height: '8px', background: 'rgba(255,255,255,0.3)', borderRadius: '4px' }}></div>
                            </div>
                            <div style={{ flex: 1, padding: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                              <div style={{ width: '80%', height: '12px', background: '#e2e8f0', borderRadius: '2px' }}></div>
                              <div style={{ width: '60%', height: '8px', background: '#f1f5f9', borderRadius: '2px' }}></div>
                              <div style={{ marginTop: 'auto', width: '40px', height: '16px', background: theme.btn, borderRadius: '4px', alignSelf: 'flex-end' }}></div>
                            </div>
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              {theme.name}
                              {isActive && <span style={{ fontSize: '0.65rem', background: '#dcfce7', color: '#166534', padding: '0.1rem 0.4rem', borderRadius: '4px', textTransform: 'uppercase', fontWeight: 800 }}>Active</span>}
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: theme.primary, border: '2px solid #fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} title="Primary"></div>
                              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: theme.secondary, border: '2px solid #fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', marginLeft: '-10px' }} title="Secondary"></div>
                              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: theme.accent, border: '2px solid #fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', marginLeft: '-10px' }} title="Accent"></div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="card-block" style={{ marginTop: '1rem', background: '#fff', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0' }}>
                    <h4 style={{ marginBottom: '1.5rem', color: '#1e293b', fontWeight: 800 }}>Theme Settings</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', marginBottom: '2rem' }}>
                      {(() => {
                        const t = THEMES.find(x => x.id === previewThemeId) || THEMES[0];
                        return (
                          <>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Primary Color</label>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '6px', background: t.primary, border: '1px solid #cbd5e1' }}></div>
                                <span style={{ fontFamily: 'monospace', color: '#1e293b', fontWeight: 600 }}>{t.primary}</span>
                              </div>
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Secondary Color</label>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '6px', background: t.secondary, border: '1px solid #cbd5e1' }}></div>
                                <span style={{ fontFamily: 'monospace', color: '#1e293b', fontWeight: 600 }}>{t.secondary}</span>
                              </div>
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Accent Color</label>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '6px', background: t.accent, border: '1px solid #cbd5e1' }}></div>
                                <span style={{ fontFamily: 'monospace', color: '#1e293b', fontWeight: 600 }}>{t.accent}</span>
                              </div>
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Button Color</label>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '6px', background: t.btn, border: '1px solid #cbd5e1' }}></div>
                                <span style={{ fontFamily: 'monospace', color: '#1e293b', fontWeight: 600 }}>{t.btn}</span>
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                    
                    <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid #e2e8f0', paddingTop: '1.5rem', flexWrap: 'wrap' }}>
                      <button 
                        onClick={() => handleApplyTheme(previewThemeId)}
                        style={{ background: THEMES.find(x => x.id === previewThemeId)?.primary || '#7A0C1A', color: '#fff', border: 'none', padding: '0.6rem 1.5rem', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'none'; }}
                      >
                        <i className="fas fa-save"></i> Save Theme
                      </button>
                      <button 
                        onClick={() => setPreviewThemeId(activeThemeId)}
                        style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '0.6rem 1.5rem', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = '#e2e8f0'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = '#f1f5f9'; }}
                      >
                        <i className="fas fa-eye"></i> Preview
                      </button>
                      <button 
                        onClick={handleResetTheme}
                        style={{ background: '#fff', color: '#ef4444', border: '1px solid #fca5a5', padding: '0.6rem 1.5rem', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = '#fef2f2'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = '#fff'; }}
                      >
                        <i className="fas fa-undo"></i> Reset
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activePanel === 'layout' && (
                <div className="admin-panel active" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#f4f6f9', padding: '1rem', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 800, color: '#1e293b' }}>
                      <i className="fas fa-cubes" style={{ color: '#7A0C1A' }}></i> Visual Layout Editor
                    </div>
                    
                    <div style={{ display: 'flex', background: '#f1f5f9', padding: '4px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <button 
                        onClick={() => setLayoutMode('desktop')}
                        style={{ background: layoutMode === 'desktop' ? '#fff' : 'transparent', color: layoutMode === 'desktop' ? '#1e293b' : '#64748b', border: 'none', padding: '0.4rem 1rem', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', boxShadow: layoutMode === 'desktop' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', display: 'flex', alignItems: 'center', gap: '0.4rem', transition: 'all 0.2s' }}>
                        <i className="fas fa-desktop"></i> Desktop
                      </button>
                      <button 
                        onClick={() => setLayoutMode('tablet')}
                        style={{ background: layoutMode === 'tablet' ? '#fff' : 'transparent', color: layoutMode === 'tablet' ? '#1e293b' : '#64748b', border: 'none', padding: '0.4rem 1rem', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', boxShadow: layoutMode === 'tablet' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', display: 'flex', alignItems: 'center', gap: '0.4rem', transition: 'all 0.2s' }}>
                        <i className="fas fa-tablet-alt"></i> Tablet
                      </button>
                      <button 
                        onClick={() => setLayoutMode('mobile')}
                        style={{ background: layoutMode === 'mobile' ? '#fff' : 'transparent', color: layoutMode === 'mobile' ? '#1e293b' : '#64748b', border: 'none', padding: '0.4rem 1rem', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', boxShadow: layoutMode === 'mobile' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', display: 'flex', alignItems: 'center', gap: '0.4rem', transition: 'all 0.2s' }}>
                        <i className="fas fa-mobile-alt"></i> Mobile
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', background: '#f1f5f9', padding: '4px', borderRadius: '6px', border: '1px solid #e2e8f0', marginRight: '0.5rem' }}>
                        <button style={{ background: 'transparent', color: '#94a3b8', border: 'none', padding: '0.4rem 0.8rem', cursor: 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem' }}><i className="fas fa-undo"></i> Undo</button>
                        <button style={{ background: 'transparent', color: '#94a3b8', border: 'none', padding: '0.4rem 0.8rem', cursor: 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem' }}><i className="fas fa-redo"></i> Redo</button>
                      </div>
                      <button style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', boxShadow: '0 2px 4px rgba(239, 68, 68, 0.3)' }}>
                        <i className="fas fa-history"></i> Reset Layout
                      </button>
                      <button style={{ background: '#3b82f6', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', boxShadow: '0 2px 4px rgba(59, 130, 246, 0.3)' }}>
                        <i className="fas fa-save"></i> Save Layout
                      </button>
                    </div>
                  </div>

                  <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', background: '#e2e8f0', borderRadius: '8px', padding: '2rem', overflow: 'auto', border: '1px solid #cbd5e1', minHeight: '600px' }}>
                    <div style={{ 
                      width: layoutMode === 'mobile' ? '375px' : (layoutMode === 'tablet' ? '768px' : '100%'),
                      height: '800px',
                      background: '#fff',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                      borderRadius: layoutMode === 'desktop' ? '8px' : '24px',
                      border: layoutMode === 'desktop' ? 'none' : '12px solid #1e293b',
                      overflow: 'hidden',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      position: 'relative'
                    }}>
                      <iframe src="/" title="Layout Preview" style={{ width: '100%', height: '100%', border: 'none' }} />
                    </div>
                  </div>
                </div>
              )}

              {activePanel === 'news-add' && (
                <div className="admin-panel active" style={{ background: '#f4f6f9', minHeight: '100%', padding: '1.5rem', borderRadius: '8px' }}>
                  
                  {/* Page Header */}
                  <div style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', margin: '0 0 0.5rem 0' }}>Add New Post</h2>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '0.95rem' }}>Create and publish news, welfare activities, official events, greetings, press releases, and party activities.</p>
                  </div>

                  <form style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }} onSubmit={handleSaveNews}>

                    {/* SECTION 1: POST INFORMATION */}
                    <div style={{ background: '#fff', borderRadius: '16px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                      <h4 style={{ color: '#0f172a', fontWeight: 700, marginBottom: '1.5rem', fontSize: '1.1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                        <i className="fas fa-file-alt" style={{ marginRight: '0.5rem', color: '#3b82f6' }}></i> Post Information
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Category</label>
                          <select value={newsForm.category} onChange={e => setNewsForm({...newsForm, category: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc', color: '#1e293b' }}>
                            <option value="News">News</option>
                            <option value="Constituency Work">Constituency Work</option>
                            <option value="Welfare Activities">Welfare Activities</option>
                            <option value="Official Events">Official Events</option>
                            <option value="Press Releases">Press Releases</option>
                            <option value="Greetings & Wishes">Greetings & Wishes</option>
                            <option value="Party Activities">Party Activities</option>
                          </select>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                          <div>
                            <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Post Title (English)</label>
                            <input type="text" value={newsForm.title_en} onChange={e => setNewsForm({...newsForm, title_en: e.target.value})} placeholder="Enter post title in English..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc', color: '#1e293b' }} />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Post Title (Tamil)</label>
                            <input type="text" value={newsForm.title_ta} onChange={e => setNewsForm({...newsForm, title_ta: e.target.value})} placeholder="Enter post title in Tamil..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc', color: '#1e293b' }} />
                          </div>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Short Description</label>
                          <textarea value={newsForm.description} onChange={e => setNewsForm({...newsForm, description: e.target.value})} rows="3" placeholder="Brief summary of the post..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc', color: '#1e293b', resize: 'vertical' }}></textarea>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Content Editor</label>
                          <div style={{ border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden' }}>
                            {/* Toolbar */}
                            <div style={{ background: '#f1f5f9', padding: '0.5rem', display: 'flex', gap: '0.25rem', borderBottom: '1px solid #cbd5e1', flexWrap: 'wrap' }}>
                              <button type="button" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '0.4rem 0.6rem', cursor: 'pointer', color: '#475569' }}><i className="fas fa-bold"></i></button>
                              <button type="button" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '0.4rem 0.6rem', cursor: 'pointer', color: '#475569' }}><i className="fas fa-italic"></i></button>
                              <button type="button" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '0.4rem 0.6rem', cursor: 'pointer', color: '#475569' }}><i className="fas fa-underline"></i></button>
                            </div>
                            <textarea value={newsForm.content} onChange={e => setNewsForm({...newsForm, content: e.target.value})} rows="10" placeholder="Write your full post content here..." style={{ width: '100%', padding: '1rem', border: 'none', outline: 'none', resize: 'vertical', fontFamily: 'inherit', color: '#1e293b' }}></textarea>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 2: IMAGE UPLOAD */}
                    <div style={{ background: '#fff', borderRadius: '16px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                      <h4 style={{ color: '#0f172a', fontWeight: 700, marginBottom: '1.5rem', fontSize: '1.1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                        <i className="fas fa-camera" style={{ marginRight: '0.5rem', color: '#10b981' }}></i> Image Upload
                      </h4>
                      
                      {!newsImageFile ? (
                        <label style={{ display: 'block', border: '2px dashed #cbd5e1', borderRadius: '12px', padding: '3rem 2rem', textAlign: 'center', background: '#f8fafc', transition: 'all 0.2s', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#3b82f6'} onMouseLeave={(e) => e.currentTarget.style.borderColor = '#cbd5e1'}>
                          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => setNewsImageFile(e.target.files[0])} />
                          <i className="fas fa-cloud-upload-alt" style={{ fontSize: '3.5rem', color: '#94a3b8', marginBottom: '1rem' }}></i>
                          <h5 style={{ margin: '0 0 0.5rem 0', color: '#1e293b', fontSize: '1.1rem' }}>Drag & Drop <span style={{ fontWeight: 400, color: '#64748b' }}>or</span> <span style={{ color: '#3b82f6' }}>Click to Upload</span></h5>
                          <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0' }}>Supported: JPG, PNG, WEBP. Maximum Size: 5 MB.</p>
                        </label>
                      ) : (
                        <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem', background: '#f8fafc', display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
                          <div style={{ position: 'relative', width: '150px', height: '100px', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                            <img src={URL.createObjectURL(newsImageFile)} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <div style={{ position: 'absolute', top: '4px', right: '4px', background: '#10b981', color: '#fff', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}><i className="fas fa-check"></i></div>
                          </div>
                          <div style={{ flex: 1 }}>
                            <h5 style={{ margin: '0 0 0.25rem 0', color: '#1e293b', fontSize: '1rem', wordBreak: 'break-all' }}>{newsImageFile.name}</h5>
                            <p style={{ margin: '0 0 1rem 0', color: '#64748b', fontSize: '0.85rem' }}>{(newsImageFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                              <label style={{ background: '#fff', border: '1px solid #cbd5e1', color: '#475569', padding: '0.4rem 1rem', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'} onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => setNewsImageFile(e.target.files[0])} />
                                <i className="fas fa-sync-alt"></i> Replace
                              </label>
                              <button type="button" onClick={() => setNewsImageFile(null)} style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', padding: '0.4rem 1rem', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#fee2e2'} onMouseLeave={e => e.currentTarget.style.background = '#fef2f2'}>
                                <i className="fas fa-trash-alt"></i> Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* SECTION 3: SEO INFORMATION */}
                    <div style={{ background: '#fff', borderRadius: '16px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                      <h4 style={{ color: '#0f172a', fontWeight: 700, marginBottom: '1.5rem', fontSize: '1.1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                        <i className="fas fa-search" style={{ marginRight: '0.5rem', color: '#f59e0b' }}></i> SEO Information
                      </h4>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Image Alt</label>
                          <input type="text" placeholder="Alternative text for image..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Image Title</label>
                          <input type="text" placeholder="Hover title for image..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Custom URL Slug</label>
                          <input type="text" placeholder="e.g. latest-welfare-event..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>SEO Title</label>
                          <input type="text" placeholder="Title for search engines..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Meta Keywords</label>
                          <input type="text" placeholder="Comma separated keywords..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Reference Link</label>
                          <input type="url" placeholder="External reference URL..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc' }} />
                        </div>
                      </div>
                    </div>

                    {/* SECTION 4: REPORTER INFORMATION */}
                    <div style={{ background: '#fff', borderRadius: '16px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                      <h4 style={{ color: '#0f172a', fontWeight: 700, marginBottom: '1.5rem', fontSize: '1.1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div><i className="fas fa-user-edit" style={{ marginRight: '0.5rem', color: '#8b5cf6' }}></i> Reporter Information</div>
                        <button type="button" style={{ background: '#e0e7ff', color: '#4f46e5', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}><i className="fas fa-plus"></i> Add Reporter</button>
                      </h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Reporter Name</label>
                          <select style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc' }}>
                            <option>Admin</option>
                            <option>Guest Reporter</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Reporter Message / Note</label>
                          <input type="text" placeholder="Internal note from reporter..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc' }} />
                        </div>
                      </div>
                    </div>

                    {/* SECTION 5: VIDEO */}
                    <div style={{ background: '#fff', borderRadius: '16px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                      <h4 style={{ color: '#0f172a', fontWeight: 700, marginBottom: '1.5rem', fontSize: '1.1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                        <i className="fas fa-video" style={{ marginRight: '0.5rem', color: '#ec4899' }}></i> Video Attachment (Optional)
                      </h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Video URL (YouTube/Vimeo)</label>
                          <input type="url" placeholder="https://..." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc', marginBottom: '1rem' }} />
                          
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Or Direct Video Upload</label>
                          <input type="file" accept="video/*" style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '8px', background: '#f8fafc' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Custom Thumbnail</label>
                          <div style={{ border: '2px dashed #cbd5e1', borderRadius: '8px', padding: '1.5rem', textAlign: 'center', background: '#f8fafc', cursor: 'pointer' }}>
                            <i className="fas fa-image" style={{ fontSize: '2rem', color: '#94a3b8', marginBottom: '0.5rem' }}></i>
                            <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Upload Thumbnail</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* BUTTONS */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem', borderTop: '1px solid #cbd5e1', paddingTop: '2rem' }}>
                      <button type="button" onClick={() => setActivePanel('news-list')} style={{ background: '#fff', color: '#64748b', border: '1px solid #cbd5e1', padding: '0.8rem 1.5rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}>Cancel</button>
                      <button type="button" onClick={() => { setNewsForm({ category: 'News', title_en: '', title_ta: '', description: '', content: '' }); setNewsImageFile(null); }} style={{ background: '#fff', color: '#ef4444', border: '1px solid #fecaca', padding: '0.8rem 1.5rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}>Reset</button>
                      <button type="button" onClick={() => alert('Preview mode opened')} style={{ background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', padding: '0.8rem 1.5rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}><i className="fas fa-eye" style={{ marginRight: '0.4rem' }}></i> Preview</button>
                      <button type="button" onClick={() => alert('Draft Saved!')} style={{ background: '#f59e0b', color: '#fff', border: 'none', padding: '0.8rem 1.5rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}><i className="fas fa-save" style={{ marginRight: '0.4rem' }}></i> Save Draft</button>
                      <button type="submit" disabled={isSaving} style={{ background: '#10b981', color: '#fff', border: 'none', padding: '0.8rem 2rem', borderRadius: '8px', fontWeight: 800, cursor: isSaving ? 'not-allowed' : 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}><i className="fas fa-paper-plane" style={{ marginRight: '0.4rem' }}></i> {isSaving ? 'Publishing...' : 'Publish'}</button>
                    </div>

                  </form>
                </div>
              )}

              {activePanel === 'web-setup' && (
                <div className="admin-panel active" style={{ background: '#F5F7FA', minHeight: '100%', padding: '1.5rem', borderRadius: '8px' }}>
                  
                  {/* Page Header */}
                  <div style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', margin: '0 0 0.5rem 0' }}>Web Setup</h2>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '0.95rem' }}>Manage website configuration, menus, footer, homepage sections, contact details, and website appearance from one place.</p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '2rem', alignItems: 'start' }}>
                    
                    {/* LEFT SETTINGS MENU */}
                    <div style={{ background: '#fff', borderRadius: '16px', padding: '1rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {[
                          { id: 'website-settings', label: 'Website Settings', icon: 'fas fa-cog' },
                          { id: 'settings-mgmt', label: 'Settings Management', icon: 'fas fa-sliders-h' },
                          { id: 'menu', label: 'Menu Management', icon: 'fas fa-bars' },
                          { id: 'footer', label: 'Footer Management', icon: 'fas fa-shoe-prints' },
                          { id: 'social-links', label: 'Social Links', icon: 'fas fa-share-alt' },
                          { id: 'contact', label: 'Contact Details', icon: 'fas fa-address-book' },
                          { id: 'homepage', label: 'Homepage Settings', icon: 'fas fa-home' },
                          { id: 'navigation', label: 'Navigation', icon: 'fas fa-compass' },
                          { id: 'theme', label: 'Theme Settings', icon: 'fas fa-palette' },
                          { id: 'seo', label: 'SEO', icon: 'fas fa-search' }
                        ].map(tab => (
                          <li key={tab.id}>
                            <button
                              onClick={() => setWebSetupTab(tab.id)}
                              style={{
                                width: '100%', textAlign: 'left', padding: '0.8rem 1rem', border: 'none', borderRadius: '8px',
                                background: webSetupTab === tab.id ? '#eff6ff' : 'transparent',
                                color: webSetupTab === tab.id ? '#2563eb' : '#475569',
                                fontWeight: webSetupTab === tab.id ? 700 : 600,
                                cursor: 'pointer', transition: 'all 0.2s',
                                display: 'flex', alignItems: 'center', gap: '0.8rem',
                                borderLeft: webSetupTab === tab.id ? '4px solid #2563eb' : '4px solid transparent'
                              }}
                            >
                              <i className={tab.icon} style={{ width: '20px', textAlign: 'center' }}></i> {tab.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* RIGHT SETTINGS PANEL */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                      
                      {webSetupTab === 'website-settings' && (
                        <form onSubmit={(e) => { e.preventDefault(); alert('Settings Saved!'); }}>
                          
                          {/* GENERAL SETTINGS */}
                          <div style={{ background: '#fff', borderRadius: '16px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
                            <h4 style={{ color: '#0f172a', fontWeight: 700, marginBottom: '1.5rem', fontSize: '1.1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                              <i className="fas fa-sliders-h" style={{ marginRight: '0.5rem', color: '#8b5cf6' }}></i> General Settings
                            </h4>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                              <div>
                                <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Website Name</label>
                                <input type="text" defaultValue="TVK Tiruchengodu" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc' }} />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Copyright Text</label>
                                <input type="text" defaultValue="© 2026 TVK. All rights reserved." style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc' }} />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Default Language</label>
                                <select style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc' }}>
                                  <option>Tamil (ta)</option>
                                  <option>English (en)</option>
                                </select>
                              </div>
                              <div>
                                <label style={{ display: 'block', fontWeight: 600, color: '#475569', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Fixed Date Format</label>
                                <select style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc' }}>
                                  <option>DD-MM-YYYY</option>
                                  <option>MM/DD/YYYY</option>
                                  <option>YYYY-MM-DD</option>
                                </select>
                              </div>
                            </div>

                            {/* TOGGLES */}
                            <h5 style={{ color: '#475569', fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>System Features</h5>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                              {[
                                { label: 'Preloader', defaultChecked: true },
                                { label: 'News Ticker', defaultChecked: true },
                                { label: 'Speed Optimization', defaultChecked: true },
                                { label: 'Archive Post', defaultChecked: false },
                                { label: 'Reporter Message', defaultChecked: true },
                                { label: 'User Login', defaultChecked: false },
                                { label: 'User Comments', defaultChecked: false }
                              ].map(toggle => (
                                <div key={toggle.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                                  <span style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' }}>{toggle.label}</span>
                                  <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '40px', height: '24px' }}>
                                    <input type="checkbox" defaultChecked={toggle.defaultChecked} style={{ opacity: 0, width: 0, height: 0 }} onChange={(e) => {
                                      e.target.nextSibling.style.background = e.target.checked ? '#10b981' : '#cbd5e1';
                                      e.target.nextSibling.firstChild.style.transform = e.target.checked ? 'translateX(16px)' : 'translateX(0)';
                                    }} />
                                    <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: toggle.defaultChecked ? '#10b981' : '#cbd5e1', transition: '.4s', borderRadius: '24px' }}>
                                      <span style={{ position: 'absolute', content: '""', height: '16px', width: '16px', left: '4px', bottom: '4px', backgroundColor: 'white', transition: '.4s', borderRadius: '50%', transform: toggle.defaultChecked ? 'translateX(16px)' : 'translateX(0)' }}></span>
                                    </span>
                                  </label>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* BRANDING ASSETS */}
                          <div style={{ background: '#fff', borderRadius: '16px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
                            <h4 style={{ color: '#0f172a', fontWeight: 700, marginBottom: '1.5rem', fontSize: '1.1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                              <i className="fas fa-paint-brush" style={{ marginRight: '0.5rem', color: '#f59e0b' }}></i> Brand Assets
                            </h4>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                              {[
                                { title: 'Website Logo', desc: 'Main header logo. Recommended: 200x50px.' },
                                { title: 'Footer Logo', desc: 'Logo used in the dark footer. Recommended: 200x50px.' },
                                { title: 'App Logo', desc: 'Square logo for web app manifests. Recommended: 512x512px.' },
                                { title: 'Sidebar Logo', desc: 'Admin panel sidebar logo. Recommended: 150x50px.' },
                                { title: 'Mobile Logo', desc: 'Compact logo for mobile screens. Recommended: 100x40px.' },
                                { title: 'Login Image', desc: 'Background for the admin login page. Recommended: 1920x1080px.' },
                                { title: 'Favicon', desc: 'Browser tab icon. Recommended: 32x32px (.ico or .png).' },
                                { title: 'Footer Background', desc: 'Pattern or image for the footer. Recommended: 1920x300px.' }
                              ].map(asset => (
                                <div key={asset.title} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem', background: '#f8fafc' }}>
                                  <label style={{ display: 'block', fontWeight: 700, color: '#1e293b', marginBottom: '0.2rem', fontSize: '0.95rem' }}>{asset.title}</label>
                                  <p style={{ color: '#64748b', fontSize: '0.8rem', margin: '0 0 1rem 0' }}>{asset.desc}</p>
                                  
                                  <div style={{ border: '2px dashed #cbd5e1', borderRadius: '8px', padding: '1.5rem', textAlign: 'center', background: '#fff', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#3b82f6'} onMouseLeave={(e) => e.currentTarget.style.borderColor = '#cbd5e1'}>
                                    <i className="fas fa-cloud-upload-alt" style={{ fontSize: '2rem', color: '#94a3b8', marginBottom: '0.5rem' }}></i>
                                    <div style={{ color: '#1e293b', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.2rem' }}>Drag & Drop or <span style={{ color: '#3b82f6' }}>Click to Upload</span></div>
                                    <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>PNG, JPG, WEBP • Max: 2MB</div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* BUTTONS */}
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', borderTop: '1px solid #cbd5e1', paddingTop: '1.5rem' }}>
                            <button type="button" style={{ background: '#fff', color: '#64748b', border: '1px solid #cbd5e1', padding: '0.8rem 1.5rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}>Cancel</button>
                            <button type="button" style={{ background: '#fff', color: '#ef4444', border: '1px solid #fecaca', padding: '0.8rem 1.5rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}>Reset</button>
                            <button type="button" style={{ background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', padding: '0.8rem 1.5rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}><i className="fas fa-external-link-alt" style={{ marginRight: '0.4rem' }}></i> Preview Website</button>
                            <button type="submit" style={{ background: '#10b981', color: '#fff', border: 'none', padding: '0.8rem 2rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}><i className="fas fa-save" style={{ marginRight: '0.4rem' }}></i> Save Changes</button>
                          </div>

                        </form>
                      )}

                      {webSetupTab === 'menu' && (
                        <div className="gov-settings-card">
                          <div className="gov-settings-card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Menu Management</span>
                            <button className="gov-btn gov-btn-primary" style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}><i className="fas fa-plus"></i> Add Menu</button>
                          </div>
                          <div className="table-container">
                            <table className="admin-table" style={{ width: '100%', marginTop: '1rem' }}>
                              <thead>
                                <tr>
                                  <th style={{ width: '50px', textAlign: 'center' }}><i className="fas fa-arrows-alt-v"></i></th>
                                  <th>Menu Name</th>
                                  <th>Link URL</th>
                                  <th style={{ textAlign: 'center' }}>Status</th>
                                  <th style={{ textAlign: 'center', width: '150px' }}>Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {[
                                  { name: 'Home', url: '/', status: true },
                                  { name: 'News', url: '/news', status: true },
                                  { name: 'Gallery', url: '/gallery', status: true },
                                  { name: 'Videos', url: '/videos', status: true },
                                  { name: 'Grievance', url: '/grievance', status: true }
                                ].map((item, index) => (
                                  <tr key={item.name} style={{ background: '#fff', transition: 'background 0.2s', cursor: 'grab' }} onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={(e) => e.currentTarget.style.background = '#fff'}>
                                    <td style={{ textAlign: 'center', color: '#cbd5e1' }}><i className="fas fa-grip-vertical"></i></td>
                                    <td style={{ fontWeight: 600, color: '#1e293b' }}>{item.name}</td>
                                    <td style={{ color: '#64748b' }}>{item.url}</td>
                                    <td style={{ textAlign: 'center' }}>
                                      <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '40px', height: '24px', margin: 0 }}>
                                        <input type="checkbox" defaultChecked={item.status} style={{ opacity: 0, width: 0, height: 0 }} onChange={(e) => {
                                          e.target.nextSibling.style.background = e.target.checked ? '#10b981' : '#cbd5e1';
                                          e.target.nextSibling.firstChild.style.transform = e.target.checked ? 'translateX(16px)' : 'translateX(0)';
                                        }} />
                                        <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: item.status ? '#10b981' : '#cbd5e1', transition: '.4s', borderRadius: '24px' }}>
                                          <span style={{ position: 'absolute', content: '""', height: '16px', width: '16px', left: '4px', bottom: '4px', backgroundColor: 'white', transition: '.4s', borderRadius: '50%', transform: item.status ? 'translateX(16px)' : 'translateX(0)' }}></span>
                                        </span>
                                      </label>
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                        <button className="gov-btn gov-btn-secondary" style={{ padding: '0.4rem 0.8rem' }}><i className="fas fa-pen"></i></button>
                                        <button className="gov-btn gov-btn-reset" style={{ padding: '0.4rem 0.8rem' }}><i className="fas fa-trash"></i></button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {webSetupTab === 'footer' && (
                        <div className="gov-settings-card">
                          <div className="gov-settings-card-title">Footer Management</div>
                          
                          <div className="gov-form-grid" style={{ gridTemplateColumns: '1fr', marginTop: '1.5rem' }}>
                            <div className="gov-form-group">
                              <label className="gov-form-label">Footer About Text</label>
                              <textarea className="gov-form-input" rows="4" placeholder="Brief description of the organization for the footer..."></textarea>
                            </div>
                            <div className="gov-form-group">
                              <label className="gov-form-label">Footer Copyright Text</label>
                              <input type="text" className="gov-form-input" defaultValue="© 2026 TVK. All rights reserved." />
                            </div>
                          </div>

                          <h5 style={{ color: '#475569', fontWeight: 700, margin: '2rem 0 1rem 0', fontSize: '1rem' }}>Display Elements</h5>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                            {[
                              { label: 'Show Quick Links', defaultChecked: true },
                              { label: 'Show Contact Details', defaultChecked: true },
                              { label: 'Show Social Media Icons', defaultChecked: true },
                              { label: 'Show Newsletter Form', defaultChecked: true }
                            ].map(toggle => (
                              <div key={toggle.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                                <span style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' }}>{toggle.label}</span>
                                <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '40px', height: '24px', margin: 0 }}>
                                  <input type="checkbox" defaultChecked={toggle.defaultChecked} style={{ opacity: 0, width: 0, height: 0 }} onChange={(e) => {
                                    e.target.nextSibling.style.background = e.target.checked ? '#10b981' : '#cbd5e1';
                                    e.target.nextSibling.firstChild.style.transform = e.target.checked ? 'translateX(16px)' : 'translateX(0)';
                                  }} />
                                  <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: toggle.defaultChecked ? '#10b981' : '#cbd5e1', transition: '.4s', borderRadius: '24px' }}>
                                    <span style={{ position: 'absolute', content: '""', height: '16px', width: '16px', left: '4px', bottom: '4px', backgroundColor: 'white', transition: '.4s', borderRadius: '50%', transform: toggle.defaultChecked ? 'translateX(16px)' : 'translateX(0)' }}></span>
                                  </span>
                                </label>
                              </div>
                            ))}
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button className="gov-btn gov-btn-primary" style={{ padding: '0.8rem 2rem' }}><i className="fas fa-save"></i> Save Footer Settings</button>
                          </div>
                        </div>
                      )}

                      {webSetupTab === 'social-links' && (
                        <div className="gov-settings-card">
                          <div className="gov-settings-card-title">Social Media Links</div>
                          <div className="gov-settings-card-subtitle">Provide links to your official social media profiles. These will be displayed in the header, footer, and contact pages.</div>
                          
                          <div className="gov-form-grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: '2rem' }}>
                            {[
                              { id: 'facebook', label: 'Facebook URL', icon: 'fab fa-facebook', color: '#1877F2', placeholder: 'https://facebook.com/...' },
                              { id: 'twitter', label: 'X (Twitter) URL', icon: 'fab fa-x-twitter', color: '#000000', placeholder: 'https://x.com/...' },
                              { id: 'instagram', label: 'Instagram URL', icon: 'fab fa-instagram', color: '#E4405F', placeholder: 'https://instagram.com/...' },
                              { id: 'youtube', label: 'YouTube Channel URL', icon: 'fab fa-youtube', color: '#FF0000', placeholder: 'https://youtube.com/...' },
                              { id: 'linkedin', label: 'LinkedIn URL', icon: 'fab fa-linkedin', color: '#0A66C2', placeholder: 'https://linkedin.com/in/...' },
                              { id: 'whatsapp', label: 'WhatsApp Number', icon: 'fab fa-whatsapp', color: '#25D366', placeholder: '+91...' },
                              { id: 'website', label: 'External Website', icon: 'fas fa-globe', color: '#475569', placeholder: 'https://...' }
                            ].map(social => (
                              <div key={social.id} className="gov-form-group">
                                <label className="gov-form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <i className={social.icon} style={{ color: social.color, fontSize: '1.1rem' }}></i> {social.label}
                                </label>
                                <input type="text" className="gov-form-input" placeholder={social.placeholder} />
                              </div>
                            ))}
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                            <button className="gov-btn gov-btn-primary" style={{ padding: '0.8rem 2rem' }}><i className="fas fa-save"></i> Save Social Links</button>
                          </div>
                        </div>
                      )}

                      {webSetupTab === 'contact' && (
                        <div className="gov-settings-card">
                          <div className="gov-settings-card-title">Contact Details Configuration</div>
                          <div className="gov-settings-card-subtitle">Manage official contact information displayed across the website.</div>
                          
                          <div className="gov-form-grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: '2rem' }}>
                            <div className="gov-form-group" style={{ gridColumn: '1 / -1' }}>
                              <label className="gov-form-label"><i className="fas fa-map-marker-alt" style={{ color: 'var(--primary)', marginRight: '0.5rem' }}></i> Official Address</label>
                              <textarea className="gov-form-input" rows="3" placeholder="Enter complete office address..." defaultValue="No. 46, South Car Street, Tiruchengodu, Namakkal - 637211"></textarea>
                            </div>
                            
                            <div className="gov-form-group">
                              <label className="gov-form-label"><i className="fas fa-phone-alt" style={{ color: 'var(--primary)', marginRight: '0.5rem' }}></i> Primary Phone</label>
                              <input type="text" className="gov-form-input" placeholder="+91..." defaultValue="+91 4288 252 444" />
                            </div>
                            
                            <div className="gov-form-group">
                              <label className="gov-form-label"><i className="fas fa-envelope" style={{ color: 'var(--primary)', marginRight: '0.5rem' }}></i> Email Address</label>
                              <input type="email" className="gov-form-input" placeholder="email@example.com" defaultValue="tiruchengodu.mla@tvk.org.in" />
                            </div>
                            
                            <div className="gov-form-group">
                              <label className="gov-form-label"><i className="fas fa-clock" style={{ color: 'var(--primary)', marginRight: '0.5rem' }}></i> Office Hours</label>
                              <input type="text" className="gov-form-input" placeholder="e.g. Mon-Fri, 9:00 AM - 5:00 PM" defaultValue="Mon-Sat, 9:00 AM - 6:00 PM" />
                            </div>
                            
                            <div className="gov-form-group">
                              <label className="gov-form-label"><i className="fas fa-ambulance" style={{ color: 'var(--primary)', marginRight: '0.5rem' }}></i> Emergency Contact</label>
                              <input type="text" className="gov-form-input" placeholder="Emergency Helpline..." />
                            </div>

                            <div className="gov-form-group" style={{ gridColumn: '1 / -1' }}>
                              <label className="gov-form-label"><i className="fas fa-map" style={{ color: 'var(--primary)', marginRight: '0.5rem' }}></i> Google Maps Embed URL</label>
                              <textarea className="gov-form-input" rows="2" placeholder="Paste Google Maps iframe src URL here..."></textarea>
                            </div>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                            <button className="gov-btn gov-btn-primary" style={{ padding: '0.8rem 2rem' }}><i className="fas fa-save"></i> Save Contact Info</button>
                          </div>
                        </div>
                      )}

                      {webSetupTab === 'homepage' && (
                        <div className="gov-settings-card">
                          <div className="gov-settings-card-title">Homepage Sections Configuration</div>
                          <div className="gov-settings-card-subtitle">Enable or disable specific sections displayed on the main homepage. Drag to reorder if necessary.</div>
                          
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginTop: '2rem' }}>
                            {[
                              { id: 'hero', label: 'Hero Banner Section', icon: 'fas fa-image', checked: true },
                              { id: 'breaking', label: 'Breaking News Ticker', icon: 'fas fa-bolt', checked: true },
                              { id: 'featured', label: 'Featured News & Updates', icon: 'fas fa-newspaper', checked: true },
                              { id: 'gallery', label: 'Photo Gallery', icon: 'fas fa-images', checked: true },
                              { id: 'videos', label: 'Video Gallery', icon: 'fas fa-video', checked: true },
                              { id: 'footer-sec', label: 'Footer Section', icon: 'fas fa-shoe-prints', checked: true },
                              { id: 'contact-sec', label: 'Contact Section', icon: 'fas fa-address-book', checked: true }
                            ].map(section => (
                              <div key={section.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                  <i className="fas fa-grip-vertical" style={{ color: '#cbd5e1', cursor: 'grab' }}></i>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', background: '#f1f5f9', borderRadius: '8px', color: 'var(--primary)' }}>
                                    <i className={section.icon}></i>
                                  </div>
                                  <span style={{ fontWeight: 600, color: '#1e293b', fontSize: '1rem' }}>{section.label}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                  <button className="gov-btn gov-btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}><i className="fas fa-cog" style={{ marginRight: '0.3rem' }}></i> Configure</button>
                                  <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '44px', height: '26px', margin: 0 }}>
                                    <input type="checkbox" defaultChecked={section.checked} style={{ opacity: 0, width: 0, height: 0 }} onChange={(e) => {
                                      e.target.nextSibling.style.background = e.target.checked ? '#10b981' : '#cbd5e1';
                                      e.target.nextSibling.firstChild.style.transform = e.target.checked ? 'translateX(18px)' : 'translateX(0)';
                                    }} />
                                    <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: section.checked ? '#10b981' : '#cbd5e1', transition: '.4s', borderRadius: '26px' }}>
                                      <span style={{ position: 'absolute', content: '""', height: '18px', width: '18px', left: '4px', bottom: '4px', backgroundColor: 'white', transition: '.4s', borderRadius: '50%', transform: section.checked ? 'translateX(18px)' : 'translateX(0)' }}></span>
                                    </span>
                                  </label>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
                            <button className="gov-btn gov-btn-primary" style={{ padding: '0.8rem 2rem' }}><i className="fas fa-save"></i> Save Layout</button>
                          </div>
                        </div>
                      )}

                      {webSetupTab !== 'website-settings' && webSetupTab !== 'menu' && webSetupTab !== 'footer' && webSetupTab !== 'social-links' && webSetupTab !== 'contact' && webSetupTab !== 'homepage' && (
                        <div style={{ background: '#fff', borderRadius: '16px', padding: '3rem', textAlign: 'center', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                          <i className="fas fa-cogs" style={{ fontSize: '3rem', color: '#cbd5e1', marginBottom: '1rem' }}></i>
                          <h4 style={{ color: '#1e293b' }}>Module Configuration</h4>
                          <p style={{ color: '#64748b' }}>The detailed settings for <strong>{webSetupTab.toUpperCase()}</strong> will be displayed here.</p>
                        </div>
                      )}

                    </div>
                  </div>
                </div>
              )}

              {activePanel === 'seo' && (
                <div className="admin-panel active" id="seo-panel">
                  <div className="panel-header">
                    <h3>Search Engine Optimization (SEO) Config</h3>
                    <i className="fas fa-search-plus" style={{ color: 'var(--primary)' }}></i>
                  </div>
                  <form id="seo-form" onSubmit={(e) => { e.preventDefault(); alert('Saved!'); }}>
                    <div className="admin-grid-layout-full">
                      <div className="card-block">
                        <div className="card-block-title">Search Engine Metadata</div>
                        <div className="form-group">
                          <label className="form-label">Meta Title</label>
                          <input type="text" className="form-input" id="seo-meta-title" placeholder="e.g. Dr. K. G. Arunraj MLA | TVK Tiruchengodu Portal" />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Meta Description</label>
                          <textarea className="form-input" id="seo-meta-desc" rows="3" style={{ resize: 'vertical' }} placeholder="e.g. Official constituency portal of Minister Dr. K. G. Arunraj MLA representing TVK in Tiruchengodu..."></textarea>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Meta Keywords (comma separated)</label>
                          <input type="text" className="form-input" id="seo-meta-keywords" placeholder="e.g. TVK, Arunraj, Tiruchengodu, MLA, Namakkal" />
                        </div>
                      </div>
                      
                      <div className="card-block">
                        <div className="card-block-title">Open Graph & Social Sharing</div>
                        <div className="form-group">
                          <label className="form-label">OG Title</label>
                          <input type="text" className="form-input" id="seo-og-title" placeholder="OG sharing title" />
                        </div>
                        <div className="form-group">
                          <label className="form-label">OG Description</label>
                          <input type="text" className="form-input" id="seo-og-desc" placeholder="OG sharing description" />
                        </div>
                      </div>

                      <div className="card-block">
                        <div className="card-block-title">Sitemap & Web Crawling</div>
                        <div className="form-checkbox-inline" style={{ marginBottom: '1rem' }}>
                          <input type="checkbox" id="seo-sitemap-enable" defaultChecked />
                          <label htmlFor="seo-sitemap-enable">Enable Auto XML Sitemap Indexing</label>
                        </div>
                        <div className="form-checkbox-inline">
                          <input type="checkbox" id="seo-search-index" defaultChecked />
                          <label htmlFor="seo-search-index">Allow Search Engines to Index this Site (Robots.txt)</label>
                        </div>
                      </div>
                      
                      <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}><i className="fas fa-save"></i> Save SEO Settings</button>
                    </div>
                  </form>
                </div>
              )}

              {activePanel === 'subscribers' && (
                <div className="admin-panel active" id="subscribers-panel">
                  <div className="panel-header">
                    <h3>Newsletter Subscribers Directory</h3>
                    <i className="fas fa-users" style={{ color: 'var(--primary)' }}></i>
                  </div>
                  
                  <div className="admin-grid-layout-full">
                    <div className="card-block">
                      <div className="card-block-title">Registered Emails</div>
                      <div className="table-container">
                        <table className="admin-table">
                          <thead>
                            <tr>
                              <th style={{ width: '80px', textAlign: 'center' }}>Sl</th>
                              <th>Email Address</th>
                              <th>Subscription Date</th>
                              <th style={{ width: '120px', textAlign: 'center' }}>Action</th>
                            </tr>
                          </thead>
                          <tbody id="subscribers-table-body">
                            {/* Rendered dynamically */}
                            <tr>
                              <td style={{ textAlign: 'center' }}>1</td>
                              <td>test@example.com</td>
                              <td>2026-07-15</td>
                              <td style={{ textAlign: 'center' }}><button className="btn" style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px' }}><i className="fas fa-trash"></i></button></td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activePanel === 'header-navigation' && (
                <div className="admin-panel active" style={{ background: '#F5F7FA', minHeight: '100%', padding: '1.5rem', borderRadius: '8px' }}>
                  <div style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', margin: '0 0 0.5rem 0' }}>Header Navigation</h2>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '0.95rem' }}>Manage top-level menu items, links, and dropdowns for the website header.</p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
                    <div className="gov-settings-card">
                      <div className="gov-settings-card-title">Add New Navigation Link</div>
                      <div className="gov-settings-card-subtitle">Create a new link to display in the main header menu.</div>
                      
                      <div className="gov-form-grid" style={{ marginTop: '1.5rem' }}>
                        <div>
                          <div className="gov-form-group">
                            <label className="gov-form-label">Link Title<span className="required">*</span></label>
                            <input type="text" className="gov-form-input" placeholder="e.g. About Us" />
                          </div>
                          <div className="gov-form-group">
                            <label className="gov-form-label">Target URL<span className="required">*</span></label>
                            <input type="text" className="gov-form-input" placeholder="e.g. /about or https://..." />
                          </div>
                        </div>
                        <div>
                          <div className="gov-form-group">
                            <label className="gov-form-label">Display Order</label>
                            <input type="number" className="gov-form-input" placeholder="1" />
                          </div>
                          <div className="gov-form-group">
                            <label className="gov-form-label">Status</label>
                            <select className="gov-form-select">
                              <option>Active</option>
                              <option>Hidden</option>
                            </select>
                          </div>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                        <button className="gov-btn gov-btn-primary">Add Link</button>
                      </div>
                    </div>

                    <div className="gov-settings-card">
                      <div className="gov-settings-card-title">Current Navigation Links</div>
                      <div className="gov-settings-card-subtitle">Drag to reorder or click to edit existing links.</div>
                      
                      <div className="header-nav-list" style={{ marginTop: '1.5rem' }}>
                        {[
                          { title: 'Home', url: '/', order: 1 },
                          { title: 'About MLA', url: '/about', order: 2 },
                          { title: 'Constituency', url: '/constituency', order: 3 },
                          { title: 'Gallery', url: '/gallery', order: 4 },
                          { title: 'Contact', url: '/contact', order: 5 }
                        ].map(link => (
                          <div key={link.title} className="header-nav-item">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <i className="fas fa-grip-vertical" style={{ color: '#cbd5e1', cursor: 'grab' }}></i>
                              <div>
                                <div style={{ fontWeight: 600, color: '#1e293b' }}>{link.title}</div>
                                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{link.url}</div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button className="gov-btn gov-btn-secondary" style={{ padding: '0.4rem 0.8rem' }}><i className="fas fa-pen"></i></button>
                              <button className="gov-btn gov-btn-reset" style={{ padding: '0.4rem 0.8rem' }}><i className="fas fa-trash"></i></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activePanel === 'footer-links' && (
                <div className="admin-panel active" style={{ background: '#F5F7FA', minHeight: '100%', padding: '1.5rem', borderRadius: '8px' }}>
                  <div style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', margin: '0 0 0.5rem 0' }}>Footer Links</h2>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '0.95rem' }}>Manage navigation items and quick links displayed in the website footer.</p>
                  </div>

                  <div className="gov-form-grid" style={{ gridTemplateColumns: '1fr', gap: '2rem' }}>
                    {/* Add New Footer Link Card */}
                    <div className="gov-settings-card" style={{ height: 'fit-content' }}>
                      <div className="gov-settings-card-title" style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>Add New Footer Link</div>
                      
                      <div className="gov-form-group">
                        <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>Link Title</label>
                        <input type="text" className="gov-form-input" placeholder="e.g., Home" />
                      </div>
                      
                      <div className="gov-form-group">
                        <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>Link URL</label>
                        <input type="text" className="gov-form-input" placeholder="e.g., /" />
                      </div>
                      
                      <div className="gov-form-group">
                        <label className="gov-form-label" style={{ textTransform: 'uppercase' }}>Display Order</label>
                        <input type="number" className="gov-form-input" placeholder="e.g., 1" />
                      </div>

                      <button className="gov-btn gov-btn-primary" style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }}>
                        <i className="fas fa-plus"></i> Add Footer Link
                      </button>
                    </div>

                    {/* Current Footer Links List */}
                    <div className="gov-settings-card">
                      <div className="gov-settings-card-title" style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Current Footer Links</span>
                        <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 'normal', textTransform: 'none' }}>Drag to reorder</span>
                      </div>
                      
                      <div className="header-nav-list">
                        {[
                          { title: 'Home', url: '/', order: 1 },
                          { title: 'News', url: '/news', order: 2 },
                          { title: 'Gallery', url: '/gallery', order: 3 },
                          { title: 'Videos', url: '/videos', order: 4 },
                          { title: 'Grievance', url: '/grievance', order: 5 }
                        ].map(link => (
                          <div key={link.title} className="header-nav-item">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <i className="fas fa-grip-vertical" style={{ color: '#cbd5e1', cursor: 'grab' }}></i>
                              <div>
                                <div style={{ fontWeight: 600, color: '#1e293b' }}>{link.title}</div>
                                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{link.url}</div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button className="gov-btn gov-btn-secondary" style={{ padding: '0.4rem 0.8rem' }}><i className="fas fa-pen"></i></button>
                              <button className="gov-btn gov-btn-reset" style={{ padding: '0.4rem 0.8rem' }}><i className="fas fa-trash"></i></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </>
          )}
        </main>
      </div>

      {/* Grievance View Modal */}
      {viewGrievance && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#fff', padding: '2rem', borderRadius: '8px', width: '90%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}>
              <h3 style={{ margin: 0, color: '#1e293b' }}>Grievance Details</h3>
              <button onClick={() => setViewGrievance(null)} style={{ background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748b' }}>&times;</button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: '#64748b' }}>Petitioner Name</strong>
                <div style={{ color: '#1e293b' }}>{viewGrievance.name || 'N/A'}</div>
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: '#64748b' }}>Mobile Number</strong>
                <div style={{ color: '#1e293b' }}>{viewGrievance.phone || 'N/A'}</div>
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: '#64748b' }}>Email</strong>
                <div style={{ color: '#1e293b' }}>{viewGrievance.email || 'N/A'}</div>
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: '#64748b' }}>Date Submitted</strong>
                <div style={{ color: '#1e293b' }}>{fmt(viewGrievance.date || viewGrievance.created_at)}</div>
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: '#64748b' }}>Ward / Area</strong>
                <div style={{ color: '#1e293b' }}>{viewGrievance.ward || 'N/A'}</div>
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: '#64748b' }}>Problem Type</strong>
                <div style={{ color: '#1e293b' }}>{viewGrievance.problem_type || 'N/A'}</div>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: '#64748b' }}>Address</strong>
                <div style={{ color: '#1e293b' }}>{viewGrievance.address || 'N/A'}</div>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <strong style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginBottom: '0.5rem' }}>Issue Description</strong>
              <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '4px', color: '#334155', border: '1px solid #e2e8f0', whiteSpace: 'pre-wrap' }}>
                {viewGrievance.details || 'No description provided.'}
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <strong style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginBottom: '0.5rem' }}>Update Status</strong>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <select 
                  id="grievanceStatusSelect"
                  defaultValue={viewGrievance.status || 'pending'} 
                  style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1', flex: 1 }}
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
                <button 
                  onClick={() => {
                    const status = document.getElementById('grievanceStatusSelect').value;
                    setStatusPrompt({ show: true, status });
                  }} 
                  className="btn" style={{ background: 'var(--primary)', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}
                >
                  Update Status
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button onClick={() => setViewGrievance(null)} style={{ padding: '0.5rem 1rem', background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm.show && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000 }}>
          <div style={{ background: '#fff', padding: '2rem', borderRadius: '8px', width: '90%', maxWidth: '400px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', color: '#ef4444', marginBottom: '1rem' }}>
              <i className="fas fa-exclamation-circle"></i>
            </div>
            <h3 style={{ margin: '0 0 1rem 0', color: '#1e293b', fontSize: '1.25rem' }}>Confirm Deletion</h3>
            <p style={{ color: '#64748b', marginBottom: '2rem' }}>Are you sure you want to delete this item? This action cannot be undone.</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <button onClick={() => setDeleteConfirm({ show: false, type: '', id: null })} style={{ padding: '0.6rem 1.5rem', background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s' }}>Cancel</button>
              <button onClick={handleConfirmDelete} style={{ padding: '0.6rem 1.5rem', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s', boxShadow: '0 2px 4px rgba(239, 68, 68, 0.3)' }}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Status Update Prompt Modal */}
      {statusPrompt.show && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10001 }}>
          <div style={{ background: '#fff', padding: '2rem', borderRadius: '8px', width: '90%', maxWidth: '450px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#1e293b', fontSize: '1.25rem' }}>Update Status</h3>
            <p style={{ color: '#64748b', marginBottom: '1rem', fontSize: '0.9rem' }}>Optional message for petitioner (Sent via Email if resolving):</p>
            <textarea
              id="statusPromptMessage"
              rows="4"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '1.5rem', fontFamily: 'inherit', resize: 'vertical' }}
              placeholder="Type your message here..."
            ></textarea>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button onClick={() => setStatusPrompt({ show: false, status: '' })} style={{ padding: '0.5rem 1rem', background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
              <button onClick={() => {
                const msg = document.getElementById('statusPromptMessage').value;
                handleUpdateGrievanceStatus(viewGrievance.id, statusPrompt.status, msg);
                setStatusPrompt({ show: false, status: '' });
              }} style={{ padding: '0.5rem 1rem', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}>Confirm Update</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast.show && (
        <div style={{
          position: 'fixed', bottom: '2rem', left: '50%', transform: 'translateX(-50%)',
          background: toast.type === 'success' ? '#10b981' : '#ef4444',
          color: '#fff', padding: '1rem 2rem', borderRadius: '8px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)', zIndex: 99999,
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          fontSize: '0.95rem', fontWeight: 600, minWidth: '280px',
          animation: 'fadeInUp 0.3s ease'
        }}>
          <span style={{ fontSize: '1.2rem' }}>{toast.type === 'success' ? '✅' : '❌'}</span>
          {toast.message}
        </div>
      )}
    </div>
  );
}
