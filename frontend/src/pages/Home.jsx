import React, { useContext, useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../AppContext';
import api from '../services/api';

const newsCategories = [
  'Constituency Work',
  'Welfare Activities',
  'Press Releases',
  'Greetings & Wishes',
  'Official Events',
  'Party Activities'
];

export default function Home() {
  const { 
    currentLang, siteConfig, allNews, allProjects, allGallery, allVideos, 
    formatDateString, getCategoryTamil, t, activeCategoryFilter, setActiveCategoryFilter
  } = useContext(AppContext);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  // Grievance form state
  const [grievanceName, setGrievanceName] = useState('');
  const [grievancePhone, setGrievancePhone] = useState('');
  const [grievanceEmail, setGrievanceEmail] = useState('');
  const [grievanceWard, setGrievanceWard] = useState('Ward 1');
  const [grievanceType, setGrievanceType] = useState('Drinking Water');
  const [grievanceDetails, setGrievanceDetails] = useState('');
  const [grievanceStatus, setGrievanceStatus] = useState({ type: '', msg: '' });
  const [submittingGrievance, setSubmittingGrievance] = useState(false);

  // Video player modal state
  const [activeVideoUrl, setActiveVideoUrl] = useState('');

  // Stats Counters state
  const [votesCount, setVotesCount] = useState(0);
  const [marginCount, setMarginCount] = useState(0);
  const [projectsCount, setProjectsCount] = useState(0);
  const [grievanceCount, setGrievanceCount] = useState(0);

  // Parse search query from URL parameter if loaded
  useEffect(() => {
    const searchVal = searchParams.get('search');
    if (searchVal) {
      setSearchQuery(searchVal);
      setTimeout(() => {
        const newsEl = document.getElementById('news');
        if (newsEl) newsEl.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    }
  }, [searchParams]);

  // Sync window-level search events (from Header SearchDropdown)
  useEffect(() => {
    const handleSearchEvent = (e) => {
      setSearchQuery(e.detail || '');
      setTimeout(() => {
        const newsEl = document.getElementById('news');
        if (newsEl) newsEl.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    };
    window.addEventListener('tvk_home_search', handleSearchEvent);
    return () => window.removeEventListener('tvk_home_search', handleSearchEvent);
  }, []);

  // Handle category menu clicks
  useEffect(() => {
    if (activeCategoryFilter) {
      setActiveTab(activeCategoryFilter);
      setActiveCategoryFilter(null);
    }
  }, [activeCategoryFilter, setActiveCategoryFilter]);

  // Stats counters animations
  useEffect(() => {
    const animateStat = (targetVal, setter, duration = 1500) => {
      let startTime = null;
      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        setter(Math.floor(progress * targetVal));
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      };
      window.requestAnimationFrame(step);
    };

    // TVK namakkal stats
    animateStat(148200, setVotesCount);
    animateStat(28712, setMarginCount);
    animateStat(84, setProjectsCount);
    animateStat(3920, setGrievanceCount);
  }, []);

  // Submit Grievance Petition Handler
  const handleGrievanceSubmit = async (e) => {
    e.preventDefault();
    if (!grievanceName.trim() || !grievancePhone.trim() || !grievanceDetails.trim()) {
      setGrievanceStatus({ type: 'error', msg: t.form_error });
      return;
    }

    setSubmittingGrievance(true);
    setGrievanceStatus({ type: '', msg: '' });

    try {
      const res = await api.post('/grievances', {
        name: grievanceName,
        phone: grievancePhone,
        email: grievanceEmail,
        ward: grievanceWard,
        problem_type: grievanceType,
        details: grievanceDetails
      });

      if (res.data.success) {
        setGrievanceStatus({ 
          type: 'success', 
          msg: `${t.form_success}${res.data.trackingId}` 
        });
        // Clear fields
        setGrievanceName('');
        setGrievancePhone('');
        setGrievanceEmail('');
        setGrievanceDetails('');
      } else {
        setGrievanceStatus({ type: 'error', msg: t.form_error });
      }
    } catch (err) {
      setGrievanceStatus({ type: 'error', msg: err.message || t.form_error });
    } finally {
      setSubmittingGrievance(false);
    }
  };

  // Filter logic for News Hub
  const getFilteredNews = () => {
    return allNews.filter(item => {
      // 1. Filter by search query
      const title = (item[`title_${currentLang}`] || '').toLowerCase();
      const content = (item[`content_${currentLang}`] || '').toLowerCase();
      const category = (item.category || '').toLowerCase();
      const matchesSearch = title.includes(searchQuery.toLowerCase()) || 
                            content.includes(searchQuery.toLowerCase()) || 
                            category.includes(searchQuery.toLowerCase());
      
      // 2. Filter by Category tab
      if (activeTab === 'All') return matchesSearch;
      return matchesSearch && item.category === activeTab;
    });
  };

  // Sections dynamic ordering configuration
  const defaultOrder = [
    "home",
    "dynamic-category-feeds",
    "news",
    "community",
    "initiatives",
    "videos",
    "voices",
    "data-highlights",
    "about",
    "grievance",
    "contact"
  ];
  const sectionOrder = (siteConfig.section_order && Array.isArray(siteConfig.section_order) && siteConfig.section_order.length > 0)
    ? siteConfig.section_order 
    : defaultOrder;

  const hiddenSections = siteConfig.hidden_sections || [];

  const filteredNews = getFilteredNews();
  const featuredNews = allNews.filter(n => n.is_featured && n.status_active !== false).slice(0, 1)[0] || allNews[0];
  const latestUpdates = allNews.filter(n => n.id !== (featuredNews ? featuredNews.id : '')).slice(0, 4);

  // Dynamic layout category feeds helper
  const homePositions = siteConfig.home_positions || [];
  const currentLangText = currentLang === 'en' ? 'English' : 'Tamil';
  const activePositions = homePositions.filter(pos => pos.status && pos.lang === currentLangText);

  // Breaking Alert news settings
  const breakingTitle = siteConfig[`breaking_title_${currentLang}`] || siteConfig.breaking_title;
  const isBreakingActive = (siteConfig.breaking_status || 'Active') === 'Active';
  const isBannerClosed = sessionStorage.getItem('tvk_breaking_banner_closed') === 'true';
  const [showBreakingBanner, setShowBreakingBanner] = useState(isBreakingActive && !isBannerClosed && !!breakingTitle);

  const handleCloseBreakingBanner = () => {
    sessionStorage.setItem('tvk_breaking_banner_closed', 'true');
    setShowBreakingBanner(false);
  };

  return (
    <div className="home-page-layout">
      {/* 1. Breaking News Alert Banner */}
      {showBreakingBanner && (
        <div className="ticker-wrap" id="top-breaking-post-banner">
          <div className="ticker-banner-inner" id="breaking-banner-inner" style={{ backgroundColor: siteConfig.breaking_bg_color || 'rgba(122, 12, 26, 0.1)' }}>
            <span className="ticker-badge" id="breaking-banner-category">
              {currentLang === 'en' ? (siteConfig.breaking_category || 'Announcements') : getCategoryTamil(siteConfig.breaking_category || 'Announcements')}
            </span>
            <div className="ticker-slider-track">
              <span className="ticker-slider-text" id="breaking-banner-title" style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-color)' }}>
                {breakingTitle}
              </span>
            </div>
            <button className="ticker-close-btn" id="close-breaking-banner-btn" title="Close Banner" onClick={handleCloseBreakingBanner}>
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>
      )}

      {/* 2. Marquee Ticker */}
      <div className="marquee-bar">
        <div className="container marquee-flex-container">
          <div className="marquee-label">
            <i className="fas fa-bullhorn animate-pulse"></i> <span>{t.breaking_news}</span>
          </div>
          <marquee className="marquee-scrolling-content" id="marquee-text-container" behavior="scroll" direction="left" scrollamount="5">
            {siteConfig[`marquee_news_${currentLang}`]}
          </marquee>
        </div>
      </div>

      {/* Dynamic Section Ordering Render */}
      <div id="homepage-sections-container">
        {sectionOrder.map((sectionId) => {
          if (hiddenSections.includes(sectionId)) return null;

          // HOME SECTION (Editorial news grid)
          if (sectionId === 'home') {
            return (
              <section key="home" id="home" className="hero-editorial-section section-padding">
                <div className="container hero-editorial-grid">
                  
                  {/* Column 1: Featured Main Card */}
                  {featuredNews && (
                    <div className="hero-col-featured" id="editorial-featured">
                      <div className="editorial-featured-img-wrap">
                        <img 
                          className="editorial-featured-img" 
                          src={featuredNews.image_url || '/images/welcome.jpg'} 
                          alt="Featured news" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="editorial-featured-content">
                        <span className="editorial-featured-meta">
                          <i className="far fa-calendar-alt"></i> {formatDateString(featuredNews.date)} • {currentLang === 'en' ? featuredNews.category : getCategoryTamil(featuredNews.category)}
                        </span>
                        <h4 className="editorial-featured-title">{featuredNews[`title_${currentLang}`]}</h4>
                        <p className="editorial-featured-desc">{featuredNews[`content_${currentLang}`]}</p>
                        <button className="editorial-read-more-btn" onClick={() => navigate(`/news/${featuredNews.id}`)}>
                          {t.read_more} <i className="fas fa-arrow-right"></i>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Column 2: Recommended News */}
                  <div className="hero-col-recommended" id="side-news-list">
                    <div className="widget-header">
                      <i className="fas fa-star widget-decor-icon"></i>
                      <h4>{t.sidebar_title}</h4>
                    </div>
                    {latestUpdates.map(item => (
                      <div 
                        key={item.id} 
                        className="recommended-item"
                        onClick={() => navigate(`/news/${item.id}`)}
                        style={{ cursor: 'pointer' }}
                      >
                        <img 
                          src={item.image_url || '/images/welcome.jpg'} 
                          alt="Thumbnail" 
                          referrerPolicy="no-referrer"
                        />
                        <div className="recommended-content">
                          <span className="recommended-category">
                            {currentLang === 'en' ? item.category : getCategoryTamil(item.category)}
                          </span>
                          <h5>{item[`title_${currentLang}`]}</h5>
                          <span className="recommended-date">{formatDateString(item.date)}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              </section>
            );
          }

          // DYNAMIC CATEGORY POSITION LAYOUT VIEWS
          if (sectionId === 'dynamic-category-feeds') {
            return (
              <section key="dynamic-category-feeds" id="dynamic-category-feeds" className="dynamic-categories-section section-padding">
                <div className="container">
                  <div className="category-ribbon" style={{ marginBottom: '2rem' }}>
                    <h3 id="category-feeds-section-title">
                      {currentLang === 'en' ? 'Category Spotlights' : 'துறை வாரியான சிறப்புப் பதிவுகள்'}
                    </h3>
                  </div>
                  
                  <div className="dynamic-category-grid" id="dynamic-category-feeds-container">
                    {activePositions.map((pos) => {
                      const posNews = allNews.filter(n => n.category === pos.category).slice(0, 3);
                      if (posNews.length === 0) return null;

                      return (
                        <div key={pos.id} className="category-column-block">
                          <div className="column-title-bar">
                            <h4>{currentLang === 'en' ? pos.category : getCategoryTamil(pos.category)}</h4>
                            <span className="decor-dot"></span>
                          </div>

                          <div className="column-posts-wrapper">
                            {posNews.map(item => (
                              <div 
                                key={item.id} 
                                className="column-post-card"
                                onClick={() => navigate(`/news/${item.id}`)}
                                style={{ cursor: 'pointer' }}
                              >
                                <img src={item.image_url || '/images/welcome.jpg'} alt="Thumbnail" referrerpolicy="no-referrer" />
                                <div className="col-post-info">
                                  <h5>{item[`title_${currentLang}`]}</h5>
                                  <span className="col-post-date">{formatDateString(item.date)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          }

          // ABOUT LEADER SECTION
          if (sectionId === 'about') {
            return (
              <section key="about" id="about" className="about-leader-section section-padding" style={{ backgroundColor: 'var(--bg-card)' }}>
                <div className="container about-grid">
                  <div className="about-image-wrap">
                    <img 
                      id="profile-mla-img" 
                      src={siteConfig.mla_image_url || '/images/arunraj.png'} 
                      alt="MLA Portrait" 
                      style={{ width: '100%', borderRadius: '12px', border: '3px solid var(--secondary)' }} 
                    />
                  </div>
                  <div className="about-text-content">
                    <span className="about-badge">{t.about_badge}</span>
                    <h3 className="section-title" style={{ marginTop: '0.5rem', marginBottom: '1rem' }}>
                      {t.profile_mla_name}
                    </h3>
                    <p className="mla-official-title" style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '1.5rem' }}>
                      {t.profile_mla_title}
                    </p>
                    
                    <div className="bio-description">
                      <p style={{ marginBottom: '1rem' }}>{t.profile_mla_bio_1}</p>
                      <p style={{ marginBottom: '2rem' }}>{t.profile_mla_bio_2}</p>
                    </div>

                    <div className="highlights-quad-grid">
                      <div className="highlight-item">
                        <i className="fas fa-building highlight-icon"></i>
                        <h5>{t.highlight_1_title}</h5>
                        <p>{t.highlight_1_desc}</p>
                      </div>
                      <div className="highlight-item">
                        <i className="fas fa-map-marked-alt highlight-icon"></i>
                        <h5>{t.highlight_2_title}</h5>
                        <p>{t.highlight_2_desc}</p>
                      </div>
                      <div className="highlight-item">
                        <i className="fas fa-hands-helping highlight-icon"></i>
                        <h5>{t.highlight_3_title}</h5>
                        <p>{t.highlight_3_desc}</p>
                      </div>
                      <div className="highlight-item">
                        <i className="fas fa-clipboard-list highlight-icon"></i>
                        <h5>{t.highlight_4_title}</h5>
                        <p>{t.highlight_4_desc}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          // STATS COUNTERS PANEL
          if (sectionId === 'data-highlights') {
            return (
              <section key="data-highlights" id="data-highlights" className="statistics-strip-section" style={{ background: 'var(--primary)', color: '#fff', padding: '3rem 0' }}>
                <div className="container statistics-grid">
                  <div className="stat-card">
                    <h3 className="stat-number">{votesCount.toLocaleString()}</h3>
                    <span className="stat-label">{t.stat_votes_label}</span>
                  </div>
                  <div className="stat-card">
                    <h3 className="stat-number">+{marginCount.toLocaleString()}</h3>
                    <span className="stat-label">{t.stat_margin_label}</span>
                  </div>
                  <div className="stat-card">
                    <h3 className="stat-number">{projectsCount}</h3>
                    <span className="stat-label">{t.stat_projects_label}</span>
                  </div>
                  <div className="stat-card">
                    <h3 className="stat-number">{grievanceCount.toLocaleString()}+</h3>
                    <span className="stat-label">{t.stat_grievance_label}</span>
                  </div>
                </div>
              </section>
            );
          }

          // NEWS HUB GRID
          if (sectionId === 'news') {
            return (
              <section key="news" id="news" className="news-hub-section section-padding">
                <div className="container">
                  <div className="section-header-flex">
                    <h3 className="section-title">{t.nav_news}</h3>
                    
                    {/* Category tabs */}
                    <div className="category-filter-tabs" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <button className={`filter-tab ${activeTab === 'All' ? 'active' : ''}`} onClick={() => setActiveTab('All')}>{t.filter_all}</button>
                      {newsCategories.map(cat => (
                        <button 
                          key={cat}
                          className={`filter-tab ${activeTab === cat ? 'active' : ''}`} 
                          onClick={() => setActiveTab(cat)}
                        >
                          {currentLang === 'en' ? cat : getCategoryTamil(cat)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {searchQuery && (
                    <div style={{ marginBottom: '1.5rem', fontWeight: 600, color: 'var(--primary)' }}>
                      {currentLang === 'en' ? `Showing results for "${searchQuery}"` : `"${searchQuery}" க்கான தேடல் முடிவுகள்`}
                    </div>
                  )}

                  {filteredNews.length === 0 ? (
                    <div style={{ padding: '3rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                      <i className="far fa-newspaper" style={{ fontSize: '3rem', color: 'var(--primary)', marginBottom: '1rem', display: 'block', opacity: 0.5 }}></i>
                      <p>{currentLang === 'en' ? 'No updates match your selection.' : 'தேடலுக்குரிய செய்திகள் எதுவும் கிடைக்கவில்லை.'}</p>
                    </div>
                  ) : (
                    <div className="news-grid-container" id="news-grid">
                      {filteredNews.slice(0, 6).map(item => (
                        <article 
                          key={item.id} 
                          className="news-card"
                          onClick={() => navigate(`/news/${item.id}`)}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="news-card-img">
                            <img src={item.image_url || '/images/welcome.jpg'} alt="News" referrerpolicy="no-referrer" />
                          </div>
                          <div className="news-card-body">
                            <span className="news-card-badge">
                              {currentLang === 'en' ? item.category : getCategoryTamil(item.category)}
                            </span>
                            <span className="news-card-date"><i className="far fa-calendar-alt"></i> {formatDateString(item.date)}</span>
                            <h4 className="news-card-title">{item[`title_${currentLang}`]}</h4>
                            <p className="news-card-text">{item[`content_${currentLang}`]}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            );
          }

          // PROJECTS SECTION
          if (sectionId === 'projects') {
            return (
              <section key="projects" id="projects" className="projects-section section-padding" style={{ backgroundColor: 'var(--bg-card)' }}>
                <div className="container">
                  <div className="section-header-centered">
                    <h3 className="section-title">{t.projects_title}</h3>
                    <p className="section-subtitle-text">{t.projects_subtitle}</p>
                  </div>

                  <div className="projects-grid-timeline" id="projects-grid">
                    {allProjects.map(proj => (
                      <div key={proj.id} className="project-detail-card">
                        <div className="project-detail-header">
                          <span className={`project-status-badge status-${proj.status}`}>
                            {proj.status === 'completed' ? t.proj_status_completed : proj.status === 'ongoing' ? t.proj_status_ongoing : t.proj_status_planned}
                          </span>
                          <h4>{proj[`title_${currentLang}`]}</h4>
                        </div>
                        <div className="project-detail-body">
                          <p className="project-desc-text">{proj[`description_${currentLang}`]}</p>
                          <div className="project-specs-grid">
                            <div className="spec-item">
                              <span className="spec-label">{t.proj_location}:</span>
                              <span className="spec-value">{proj[`location_${currentLang}`]}</span>
                            </div>
                            <div className="spec-item">
                              <span className="spec-label">{t.proj_impact}:</span>
                              <span className="spec-value">{proj[`impact_${currentLang}`]}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          // GALLERY SECTION
          if (sectionId === 'gallery') {
            return (
              <section key="gallery" id="gallery" className="gallery-section section-padding">
                <div className="container">
                  <h3 className="section-title">{t.gallery_title}</h3>
                  <div className="gallery-grid" id="gallery-grid">
                    {allGallery.map(item => (
                      <div key={item.id} className="gallery-card">
                        <img className="gallery-img" src={item.image_url} alt="Gallery" />
                        <div className="gallery-overlay">
                          <p className="gallery-caption">{item[`caption_${currentLang}`]}</p>
                          <span className="gallery-date"><i className="far fa-calendar-alt"></i> {formatDateString(item.date)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          // VIDEOS SECTION
          if (sectionId === 'videos') {
            return (
              <section key="videos" id="videos" className="video-section section-padding" style={{ backgroundColor: 'var(--bg-card)' }}>
                <div className="container">
                  <h3 className="section-title">{t.videos_title}</h3>
                  <div className="video-main-layout">
                    {allVideos.map(video => (
                      <div key={video.id} className="video-card-item">
                        <div className="video-thumbnail-wrap" onClick={() => setActiveVideoUrl(video.video_url)}>
                          <img className="video-thumbnail" src={video.thumbnail_url || '/images/welcome.jpg'} alt="Video thumbnail" />
                          <div className="play-button-overlay">
                            <i className="fas fa-play"></i>
                          </div>
                        </div>
                        <div className="video-card-info">
                          <h4>{video[`title_${currentLang}`]}</h4>
                          <span className="video-pub-date"><i className="far fa-calendar-alt"></i> {formatDateString(video.date)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Video modal player overlay */}
                {activeVideoUrl && (
                  <div className="video-modal-overlay" style={{ display: 'flex' }} onClick={() => setActiveVideoUrl('')}>
                    <div className="video-modal-container" onClick={(e) => e.stopPropagation()}>
                      <button className="video-modal-close" onClick={() => setActiveVideoUrl('')}>
                        <i className="fas fa-times"></i>
                      </button>
                      <div className="video-modal-iframe-wrap">
                        <iframe 
                          src={activeVideoUrl} 
                          title="YouTube video player" 
                          frameBorder="0" 
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                          allowFullScreen
                        ></iframe>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            );
          }

          // GRIEVANCE SECTION
          if (sectionId === 'grievance') {
            return (
              <section key="grievance" id="grievance" className="grievance-form-section section-padding">
                <div className="container grievance-grid">
                  <div className="grievance-info-block">
                    <span className="badge-decor">{currentLang === 'en' ? 'Direct Citizens Desk' : 'நேரடி மக்கள் தொடர்பு'}</span>
                    <h3>{t.grievance_title}</h3>
                    <p className="grievance-subtitle">{t.grievance_subtitle}</p>
                    <p className="grievance-details-intro">{t.grievance_intro}</p>

                    <div className="grievance-steps">
                      <div className="step-card">
                        <div className="step-num">01</div>
                        <h5>{t.griev_step_1}</h5>
                      </div>
                      <div className="step-card">
                        <div className="step-num">02</div>
                        <h5>{t.griev_step_2}</h5>
                      </div>
                      <div className="step-card">
                        <div className="step-num">03</div>
                        <h5>{t.griev_step_3}</h5>
                      </div>
                    </div>
                  </div>

                  <div className="grievance-form-block">
                    <form id="grievance-form" onSubmit={handleGrievanceSubmit}>
                      <div className="form-row-2">
                        <div className="form-group">
                          <label className="form-label">{t.form_name} *</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            required 
                            value={grievanceName}
                            onChange={(e) => setGrievanceName(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">{t.form_phone} *</label>
                          <input 
                            type="tel" 
                            className="form-input" 
                            required 
                            value={grievancePhone}
                            onChange={(e) => setGrievancePhone(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="form-row-3">
                        <div className="form-group">
                          <label className="form-label">{t.form_email}</label>
                          <input 
                            type="email" 
                            className="form-input" 
                            value={grievanceEmail}
                            onChange={(e) => setGrievanceEmail(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">{t.form_ward} *</label>
                          <select 
                            className="form-input" 
                            value={grievanceWard} 
                            onChange={(e) => setGrievanceWard(e.target.value)}
                          >
                            <option value="Ward 1">Ward 1</option>
                            <option value="Ward 2">Ward 2</option>
                            <option value="Ward 3">Ward 3</option>
                            <option value="Ward 4">Ward 4</option>
                            <option value="Ward 5">Ward 5</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">{t.form_type} *</label>
                          <select 
                            className="form-input" 
                            value={grievanceType} 
                            onChange={(e) => setGrievanceType(e.target.value)}
                          >
                            <option value="Drinking Water">Drinking Water</option>
                            <option value="Street Lights">Street Lights</option>
                            <option value="Drainage/Sewage">Drainage/Sewage</option>
                            <option value="Road Repairs">Road Repairs</option>
                            <option value="Handloom weaving support">Handloom weaving support</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">{t.form_desc} *</label>
                        <textarea 
                          className="form-textarea" 
                          rows="4" 
                          required 
                          placeholder={t.form_desc_placeholder}
                          value={grievanceDetails}
                          onChange={(e) => setGrievanceDetails(e.target.value)}
                        ></textarea>
                      </div>

                      <button type="submit" className="form-submit-btn" disabled={submittingGrievance}>
                        {submittingGrievance ? t.form_submitting : t.form_submit}
                      </button>

                      {grievanceStatus.msg && (
                        <div 
                          className={`form-alert ${grievanceStatus.type}`} 
                          style={{
                            marginTop: '1.5rem',
                            padding: '1rem',
                            borderRadius: '6px',
                            fontWeight: 600,
                            backgroundColor: grievanceStatus.type === 'success' ? '#ebfbee' : '#fdf2f4',
                            color: grievanceStatus.type === 'success' ? '#27ae60' : '#7a0c1a',
                            border: `1px solid ${grievanceStatus.type === 'success' ? '#27ae60' : '#7a0c1a'}`
                          }}
                        >
                          <i className={`fas ${grievanceStatus.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i> {grievanceStatus.msg}
                        </div>
                      )}
                    </form>
                  </div>
                </div>
              </section>
            );
          }

          // CONTACT US & MAP EMBED SECTION
          if (sectionId === 'contact') {
            return (
              <section key="contact" id="contact" className="contact-office-section section-padding" style={{ backgroundColor: 'var(--bg-card)' }}>
                <div className="container contact-office-grid">
                  <div className="map-embed-block">
                    <iframe 
                      title="MLA Constituency Legislative Office Location Map" 
                      src={siteConfig.contact_map_src || `https://maps.google.com/maps?q=${siteConfig.contact_latitude || '11.3791'},${siteConfig.contact_longitude || '77.8967'}&hl=en&z=14&output=embed`}
                      width="100%" 
                      height="380" 
                      style={{ border: 0, borderRadius: '8px' }} 
                      allowFullScreen="" 
                      loading="lazy"
                    ></iframe>
                  </div>
                  
                  <div className="office-address-block">
                    <span className="badge-decor">{currentLang === 'en' ? 'Central Legislative Office' : 'தலைமை தொகுதி அலுவலகம்'}</span>
                    <h3>{t.footer_contact_title}</h3>
                    <p className="office-full-address" style={{ fontSize: '1.1rem', margin: '1.5rem 0', lineHeight: 1.6 }}>
                      {siteConfig[`office_address_${currentLang}`]}
                    </p>
                    
                    <div className="office-comms-list">
                      <div className="comm-card">
                        <i className="fas fa-phone-alt comm-icon"></i>
                        <div className="comm-info">
                          <h5>{currentLang === 'en' ? 'Telephone Desk' : 'தொலைபேசி எண்'}</h5>
                          <p><a href={`tel:${siteConfig.phone}`}>{siteConfig.phone}</a></p>
                          {siteConfig.contact_phone_two && (
                            <p><a href={`tel:${siteConfig.contact_phone_two}`}>{siteConfig.contact_phone_two}</a></p>
                          )}
                        </div>
                      </div>
                      <div className="comm-card">
                        <i className="fas fa-envelope comm-icon"></i>
                        <div className="comm-info">
                          <h5>{currentLang === 'en' ? 'Official Email ID' : 'மின்னஞ்சல் முகவரி'}</h5>
                          <p><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
}
