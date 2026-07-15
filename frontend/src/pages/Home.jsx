import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import api from '../services/api';
// Backend base URL for resolving uploaded file paths
const BACKEND_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:8000';
const resolveUrl = (url) => {
  if (!url) return '';
  return url.startsWith('/uploads/') ? BACKEND_URL + url : url;
};
const isUploadedFile = (url) => url && (url.startsWith('/uploads/') || url.includes('/uploads/'));
const getYouTubeId = (url) => {
  if (!url) return null;
  const embedMatch = url.match(/youtube\.com\/embed\/([^?&/]+)/);
  if (embedMatch) return embedMatch[1];
  const match = url.match(/(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/);
  return match ? match[1] : null;
};

// Helper to format date
const formatDate = (dateStr, lang) => {
  if (!dateStr) return '';
  const dateObj = new Date(dateStr);
  if (isNaN(dateObj.getTime())) return '';
  if (lang === 'en') {
    return dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } else {
    const monthsTamil = ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"];
    return `${dateObj.getDate()} ${monthsTamil[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
  }
};

const getCategoryTamil = (cat) => {
  const categoriesTamil = {
    "Constituency Work": "தொகுதி பணிகள்",
    "Welfare Activities": "நலத்திட்ட உதவிகள்",
    "Press Releases": "அறிக்கைகள்",
    "Greetings & Wishes": "வாழ்த்துக்கள்",
    "Official Events": "அதிகாரப்பூர்வ நிகழ்வுகள்",
    "Party Activities": "கட்சி செயல்பாடுகள்",
    "Party Alliance": "கூட்டணி",
    "Governance": "நிர்வாகம்"
  };
  return categoriesTamil[cat] || cat;
};

export default function Home() {
  const { currentLang, t } = useApp();
  const navigate = useNavigate();
  const [news, setNews] = useState([]);
  const [videos, setVideos] = useState([]);
  const [activeVideo, setActiveVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Grievance Form State
  const [grievanceForm, setGrievanceForm] = useState({ name: '', phone: '', email: '', ward: '', type: '', description: '' });
  const [grievanceStatus, setGrievanceStatus] = useState(null); // { success: true, trackingId } or { error: '' }
  const [submittingGrievance, setSubmittingGrievance] = useState(false);

  // Fetch initial data
  const fetchData = useCallback(async () => {
    try {
      const [newsRes, videosRes] = await Promise.all([
        api.get('/news'),
        api.get('/videos')
      ]);
      const newsData = Array.isArray(newsRes.data) ? newsRes.data : [];
      const videosData = Array.isArray(videosRes.data) ? videosRes.data : [];
      setNews(newsData);
      setVideos(videosData);
      if (videosData.length > 0) {
        setActiveVideo(videosData[0]);
      }
    } catch (err) {
      console.error('Failed to load home page data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle scroll to hash
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 300);
    }
  }, [window.location.hash]);

  // Expose category filtering globally for navbar links
  useEffect(() => {
    window.filterNewsByCategory = (category) => {
      setActiveCategory(category);
      const newsEl = document.getElementById('news');
      if (newsEl) {
        newsEl.scrollIntoView({ behavior: 'smooth' });
      }
    };
    window.clearCategoryFilter = () => {
      setActiveCategory(null);
    };
    return () => {
      delete window.filterNewsByCategory;
      delete window.clearCategoryFilter;
    };
  }, []);

  // Filter news based on search and category
  const getFilteredNews = () => {
    return news.filter(item => {
      const matchesCategory = !activeCategory || item.category === activeCategory;
      const titleText = item[`title_${currentLang}`] || '';
      const contentText = item[`content_${currentLang}`] || '';
      const matchesSearch = !searchQuery ||
        titleText.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contentText.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  };

  const filteredNews = getFilteredNews();

  // News detail navigation
  const openNewsDetail = (id) => {
    navigate(`/news/${id}`);
  };

  // Grievance Submit Handler
  const handleGrievanceSubmit = async (e) => {
    e.preventDefault();
    setSubmittingGrievance(true);
    setGrievanceStatus(null);
    try {
      const res = await api.post('/grievances', {
        name: grievanceForm.name,
        phone: grievanceForm.phone,
        email: grievanceForm.email,
        ward: grievanceForm.ward,
        type: grievanceForm.type,
        description: grievanceForm.description
      });
      if (res.data.success) {
        setGrievanceStatus({ success: true, trackingId: res.data.trackingId });
        setGrievanceForm({ name: '', phone: '', email: '', ward: '', type: '', description: '' });
      } else {
        setGrievanceStatus({ error: 'Grievance submission failed. Please check fields.' });
      }
    } catch (err) {
      setGrievanceStatus({ error: err.response?.data?.error || 'Failed to connect to server.' });
    } finally {
      setSubmittingGrievance(false);
    }
  };

  const getYouTubeId = (url) => {
    if (!url) return 's4a47eu-SIE';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : url;
  };

  if (loading) {
    return <div className="loading-placeholder" style={{ padding: '5rem', textAlign: 'center' }}>Loading TVK Tiruchengodu Portal...</div>;
  }

  // Hero Grid news assignment
  const featuredHero = news.find(n => n.is_featured) || news[0];
  const stackedHero = news.filter(n => n.id !== (featuredHero?.id)).slice(0, 2);
  const trendingHero = news.filter(n => n.id !== (featuredHero?.id)).slice(2, 6);

  // Latest Articles assignments
  const latestFeatured = filteredNews[0];
  const latestList = filteredNews.slice(1, 9);
  const latestBottom = filteredNews.slice(9, 12).length > 0 ? filteredNews.slice(9, 12) : filteredNews.slice(1, 4);

  // Community news assignments
  const communityNews = news.filter(n => n.category === "Welfare Activities" || n.category === "Constituency Work");
  const communityGrid = communityNews.slice(0, 6);
  const communitySidebarHero = communityNews[6] || communityNews[0];
  const communitySidebarList = communityNews.slice(1, 5);

  return (
    <>
      {/* 4. EDITORIAL NEWSPAPER HERO GRID SECTION */}
      <section className="hero-news-section" id="home">
        <div className="container">
          <div className="hero-grid-trio">
            {/* 4a. Left Col (45%): Dynamic Large Featured News Card */}
            {featuredHero && (
              <div className="hero-col-featured" id="featured-story-card" onClick={() => openNewsDetail(featuredHero.id)} style={{ cursor: 'pointer' }}>
                <div className="featured-img-wrap">
                  <img className="featured-img" id="featured-img" src={featuredHero.image_url || "images/lake.jpg"} alt="Featured News" referrerpolicy="no-referrer" />
                  <span className="featured-category-badge" id="featured-category">
                    {currentLang === 'en' ? featuredHero.category : getCategoryTamil(featuredHero.category)}
                  </span>
                </div>
                <div className="featured-overlay-content">
                  <div className="featured-meta-row">
                    <span id="featured-date"><i className="far fa-calendar-alt"></i> {formatDate(featuredHero.date, currentLang)}</span>
                  </div>
                  <h2 className="featured-headline" id="featured-title">{featuredHero[`title_${currentLang}`]}</h2>
                  <p className="featured-excerpt" id="featured-desc">
                    {featuredHero[`content_${currentLang}`]?.substring(0, 160)}...
                  </p>
                </div>
              </div>
            )}

            {/* 4b. Middle Col (25%): 2 Stacked Image Cards */}
            <div className="hero-col-stacked" id="hero-stacked-cards">
              {stackedHero.map(item => (
                <div className="stacked-card-mini" key={item.id} onClick={() => openNewsDetail(item.id)} style={{ cursor: 'pointer' }}>
                  <div className="stacked-img-wrap">
                    <img className="stacked-img" src={item.image_url} alt="Secondary news" referrerpolicy="no-referrer" />
                  </div>
                  <div className="stacked-overlay-content">
                    <span className="stacked-category">{currentLang === 'en' ? item.category : getCategoryTamil(item.category)}</span>
                    <h4 className="stacked-title">{item[`title_${currentLang}`]}</h4>
                  </div>
                </div>
              ))}
            </div>

            {/* 4c. Right Col (30%): Dense list of 4 text-only trending news */}
            <div className="hero-col-trending">
              <div className="trending-header">
                <h3>Trending Now</h3>
                <i className="fas fa-fire"></i>
              </div>
              <div className="trending-list" id="hero-trending-list">
                {trendingHero.map((item, idx) => (
                  <div className="trending-text-card" key={item.id} onClick={() => openNewsDetail(item.id)} style={{ cursor: 'pointer' }}>
                    <span className="trending-num-tag">#{idx + 1} {currentLang === 'en' ? item.category : getCategoryTamil(item.category)}</span>
                    <h4 className="trending-headline">{item[`title_${currentLang}`]}</h4>
                    <span className="trending-meta">{formatDate(item.date, currentLang)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4B. DYNAMIC CATEGORY POSITION FEEDS */}
      {activeCategory && (
        <section className="dynamic-category-feeds-section section-padding" id="dynamic-category-feeds" style={{ backgroundColor: 'var(--bg-color)', padding: '3rem 0', borderTop: '1px solid var(--border-color)' }}>
          <div className="container">
            <div className="category-ribbon-premium" style={{ marginBottom: '1.5rem' }}>
              <h3 id="category-feeds-section-title">Constituency Category Feeds</h3>
              <div className="ribbon-actions">
                <span className="ribbon-decor-tag">Home Page Layout Positions</span>
              </div>
            </div>
            <div id="dynamic-category-feeds-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
              {/* Category feeds list */}
            </div>
          </div>
        </section>
      )}

      {/* 5. LATEST ARTICLES GRID */}
      <section className="latest-articles-section section-padding" id="news">
        <div className="container">
          <div className="news-portal-wrapper">
            {/* LEFT MAIN CONTENT AREA (72%) */}
            <div className="news-main-column">
              <div className="category-ribbon-premium">
                <h3 data-i18n="nav_news">செய்திகள் & ஊடகங்கள்</h3>
                <div className="ribbon-actions">
                  <span className="ribbon-decor-tag">Constituency Feed</span>
                </div>
              </div>

              {activeCategory && (
                <div id="active-category-filter-info">
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(144, 2, 32, 0.1)', color: 'var(--primary)', padding: '0.35rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '1.5rem', border: '1px solid var(--primary)' }}>
                    <span>{currentLang === 'en' ? 'Category' : 'வகை'}: {currentLang === 'en' ? activeCategory : getCategoryTamil(activeCategory)}</span>
                    <i className="fas fa-times-circle" style={{ cursor: 'pointer', marginLeft: 4 }} onClick={() => setActiveCategory(null)}></i>
                  </div>
                </div>
              )}

              {filteredNews.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <i className="far fa-newspaper" style={{ fontSize: '2.5rem', color: 'var(--primary)', marginBottom: '0.5rem', display: 'block', opacity: 0.5 }}></i>
                  <p>{currentLang === 'en' ? 'No updates match your filter.' : 'தேடலுக்குரிய செய்திகள் எதுவும் கிடைக்கவில்லை.'}</p>
                </div>
              ) : (
                <>
                  <div className="editorial-top-block">
                    {/* Left Large Featured Card */}
                    {latestFeatured && (
                      <div className="editorial-featured-card" id="editorial-featured" onClick={() => openNewsDetail(latestFeatured.id)} style={{ cursor: 'pointer' }}>
                        <div className="editorial-featured-img-wrap">
                          <img className="editorial-featured-img" src={latestFeatured.image_url} alt="Featured" referrerpolicy="no-referrer" />
                        </div>
                        <div className="editorial-featured-content">
                          <span className="editorial-featured-meta">
                            <i className="far fa-calendar-alt"></i> {formatDate(latestFeatured.date, currentLang)} • {currentLang === 'en' ? latestFeatured.category : getCategoryTamil(latestFeatured.category)}
                          </span>
                          <h4 className="editorial-featured-title">{latestFeatured[`title_${currentLang}`]}</h4>
                        </div>
                      </div>
                    )}

                    {/* Right Two Columns List */}
                    <div className="editorial-list-columns">
                      <div className="editorial-col" id="editorial-col-1">
                        {latestList.filter((_, i) => i % 2 === 0).map(item => (
                          <div className="editorial-list-item" key={item.id} onClick={() => openNewsDetail(item.id)}>
                            <div className="editorial-thumb-wrap">
                              <img className="editorial-thumb" src={item.image_url} alt="Thumb" referrerpolicy="no-referrer" />
                            </div>
                            <div className="editorial-list-content">
                              <h4 className="editorial-list-title">{item[`title_${currentLang}`]}</h4>
                              <span className="editorial-list-date">{formatDate(item.date, currentLang)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="editorial-col" id="editorial-col-2">
                        {latestList.filter((_, i) => i % 2 !== 0).map(item => (
                          <div className="editorial-list-item" key={item.id} onClick={() => openNewsDetail(item.id)}>
                            <div className="editorial-thumb-wrap">
                              <img className="editorial-thumb" src={item.image_url} alt="Thumb" referrerpolicy="no-referrer" />
                            </div>
                            <div className="editorial-list-content">
                              <h4 className="editorial-list-title">{item[`title_${currentLang}`]}</h4>
                              <span className="editorial-list-date">{formatDate(item.date, currentLang)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row: 3 Visual Overlay Cards side by side */}
                  <div className="bottom-overlay-row" id="editorial-bottom-row">
                    {latestBottom.map(item => (
                      <div className="overlay-news-card" key={item.id} onClick={() => openNewsDetail(item.id)}>
                        <img className="overlay-card-img" src={item.image_url} alt="News item" referrerpolicy="no-referrer" />
                        <div className="overlay-card-mask">
                          <span className="overlay-card-category">{currentLang === 'en' ? item.category : getCategoryTamil(item.category)}</span>
                          <h4 className="overlay-card-title">{item[`title_${currentLang}`]}</h4>
                          <span className="overlay-card-meta"><i className="far fa-calendar-alt"></i> {formatDate(item.date, currentLang)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* RIGHT SIDEBAR AREA (28% Width) */}
            <div className="news-sidebar-column">
              <div className="sidebar-widget follow-us-widget">
                <h4 className="widget-title">FOLLOW US</h4>
                <div className="follow-grid-premium">
                  <a href="https://www.facebook.com/people/Arunraaj-TVK/61579221207463/#" target="_blank" rel="noreferrer" className="follow-box fb-box" id="follow-fb">
                    <i className="fab fa-facebook-f"></i>
                    <div className="follow-info"><span className="follow-count">13.1K</span><span className="follow-lbl">Followers</span></div>
                  </a>
                  <a href="https://x.com/arunraajkg" target="_blank" rel="noreferrer" className="follow-box tw-box" id="follow-tw">
                    <i className="fab fa-twitter"></i>
                    <div className="follow-info"><span className="follow-count">2.0K</span><span className="follow-lbl">Followers</span></div>
                  </a>
                  <a href="https://www.instagram.com/arunraajkg/?hl=en" target="_blank" rel="noreferrer" className="follow-box ig-box" id="follow-ig">
                    <i className="fab fa-instagram"></i>
                    <div className="follow-info"><span className="follow-count">17.5K</span><span className="follow-lbl">Followers</span></div>
                  </a>
                  <a href="https://www.youtube.com/results?search_query=arunraj+tvk" target="_blank" rel="noreferrer" className="follow-box yt-box" id="follow-yt">
                    <i className="fab fa-youtube"></i>
                    <div className="follow-info"><span className="follow-count">15</span><span className="follow-lbl">Followers</span></div>
                  </a>
                </div>
              </div>

              {/* Top Week Widget */}
              <div className="sidebar-widget top-week-widget">
                <h4 className="widget-title">TOP WEEK</h4>
                <div className="recommended-list-columns">
                  {news.slice(0, 3).map(item => (
                    <div className="recommended-item" key={item.id} onClick={() => openNewsDetail(item.id)} style={{ cursor: 'pointer' }}>
                      <div className="recommended-thumb-wrap">
                        <img className="recommended-thumb" src={item.image_url} alt="Thumb" referrerpolicy="no-referrer" />
                      </div>
                      <div className="recommended-item-content">
                        <h5 className="recommended-item-title">{item[`title_${currentLang}`]}</h5>
                        <span className="recommended-item-date">{formatDate(item.date, currentLang)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. COMMUNITY UPDATES (Welfare Activities & Constituency Work Grid) */}
      <section className="community-updates-section section-padding" id="community" style={{ backgroundColor: 'var(--bg-card)' }}>
        <div className="container">
          <div className="news-portal-wrapper">
            {/* LEFT MAIN CONTENT AREA */}
            <div className="news-main-column">
              <div className="category-ribbon-premium">
                <h3 data-i18n="filter_welfare">நலத்திட்ட உதவிகள் & தொகுதி பணிகள்</h3>
                <div className="ribbon-actions">
                  <span className="ribbon-decor-tag">Community Action</span>
                </div>
              </div>
              <div className="bottom-overlay-row" id="community-main-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                {communityGrid.map(item => (
                  <div className="editorial-featured-card" key={item.id} onClick={() => openNewsDetail(item.id)} style={{ boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', cursor: 'pointer' }}>
                    <div className="editorial-featured-img-wrap" style={{ height: 160 }}>
                      <img className="editorial-featured-img" src={item.image_url} alt="Community" referrerpolicy="no-referrer" />
                    </div>
                    <div className="editorial-featured-content" style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', flexGrow: 1 }}>
                      <h4 className="editorial-featured-title" style={{ fontSize: '0.9rem', fontWeight: 700, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: 'auto' }}>
                        {item[`title_${currentLang}`]}
                      </h4>
                      <span className="editorial-featured-meta" style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.4rem' }}>
                        <i className="far fa-user"></i> Admin • <i className="far fa-calendar-alt"></i> {formatDate(item.date, currentLang)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT SIDEBAR AREA */}
            <div className="news-sidebar-column">
              <div className="sidebar-widget tvk-leader-banner-widget" style={{ padding: 0, overflow: 'hidden', background: 'linear-gradient(135deg, #4a030b 0%, #1a0104 100%)', border: '1.5px solid var(--secondary)' }}>
                <div className="tvk-banner-decor-line" style={{ height: 4, background: 'var(--secondary)' }}></div>
                <div style={{ padding: '1.25rem', textAlign: 'center', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
                  <img src="images/tvklogo.png" alt="TVK Party Logo" style={{ width: 75, height: 75, objectFit: 'contain', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <h4 style={{ fontFamily: 'var(--font-title)', fontSize: '1.05rem', fontWeight: 800, color: 'var(--secondary)', letterSpacing: '0.5px', margin: 0 }}>தமிழக வெற்றி கழகம்</h4>
                    <span style={{ fontSize: '0.7rem', color: '#ddd', fontWeight: 700, textTransform: 'uppercase' }}>Tamilaga Vettri Kazhagam</span>
                  </div>
                  <div style={{ borderTop: '1px dashed rgba(255,255,255,0.2)', width: '100%', margin: '0.25rem 0' }}></div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left', width: '100%', background: 'rgba(255,255,255,0.05)', padding: '0.65rem', borderRadius: 6 }}>
                    <img src="images/arunraj.png" alt="Dr. K. G. Arunraj" style={{ width: 45, height: 45, objectFit: 'cover', borderRadius: '50%', border: '1.5px solid var(--secondary)' }} />
                    <div>
                      <h5 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>டாக்டர் கே. ஜி. அருண்ராஜ்</h5>
                      <span style={{ fontSize: '0.65rem', color: 'var(--secondary)', fontWeight: 600 }}>திருச்செங்கோடு சட்டமன்ற உறுப்பினர்</span>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.75rem', fontStyle: 'italic', color: '#eee', margin: 0, lineHeight: 1.35, fontWeight: 500 }}>
                    "மக்களுக்காக நாம், மக்கள் பணியில் தவெக! நேர்மையான மற்றும் தூய்மையான நிர்வாகமே நமது லட்சியம்!"
                  </p>
                </div>
              </div>

              {/* Top Week */}
              <div className="sidebar-widget top-week-widget">
                <h4 className="widget-title">TOP WEEK</h4>
                {communitySidebarHero && (
                  <div className="recommended-hero" onClick={() => openNewsDetail(communitySidebarHero.id)} style={{ cursor: 'pointer' }}>
                    <img src={communitySidebarHero.image_url} alt="Top Week Hero" referrerpolicy="no-referrer" />
                    <div className="recommended-hero-overlay">
                      <span className="overlay-card-category" style={{ marginBottom: '0.35rem', fontSize: '0.6rem' }}>
                        {currentLang === 'en' ? communitySidebarHero.category : getCategoryTamil(communitySidebarHero.category)}
                      </span>
                      <h5 className="recommended-hero-title">{communitySidebarHero[`title_${currentLang}`]}</h5>
                    </div>
                  </div>
                )}
                <div className="recommended-list" id="community-sidebar-list">
                  {communitySidebarList.map(item => (
                    <div className="recommended-item" key={item.id} onClick={() => openNewsDetail(item.id)} style={{ cursor: 'pointer' }}>
                      <div className="recommended-thumb-wrap">
                        <img className="recommended-thumb" src={item.image_url} alt="Thumbnail" referrerpolicy="no-referrer" />
                      </div>
                      <div className="recommended-item-content">
                        <h5 className="recommended-item-title">{item[`title_${currentLang}`]}</h5>
                        <span className="recommended-item-date">{formatDate(item.date, currentLang)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. GOVERNMENT & WELFARE INITIATIVES */}
      <section className="initiatives-section section-padding" id="initiatives">
        <div className="container">
          <div className="category-ribbon">
            <h3>அரசு திட்டங்கள் & முன்னெடுப்புகள்</h3>
            <span className="ribbon-decor">Constituency Welfare</span>
          </div>
          <div className="initiatives-showcase-split">
            <a href="https://thefederal.com/elections-2026/people-want-change-money-alone-will-not-decide-outcomes-tvk-arunraj-239905" target="_blank" rel="noreferrer" className="initiative-showcase-card" style={{ textDecoration: 'none', color: 'inherit', display: 'block', cursor: 'pointer' }}>
              <div className="init-image-wrap">
                <img src="images/interview.png" alt="Arunraj TVK Interview" referrerpolicy="no-referrer" />
                <span className="init-status-pill" style={{ backgroundColor: 'var(--primary)' }}>Exclusive Interview</span>
              </div>
              <div className="init-body">
                <h4>'People want change, money alone will not decide outcomes': TVK's Arunraj | Interview</h4>
                <p>As political equations shift in Tamil Nadu, the emergence of TVK is being positioned as a direct challenge to the establishment. Read the full interview...</p>
                <div className="init-stats" style={{ marginTop: '1.5rem', borderTop: 'none', paddingTop: 0 }}>
                  <span style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '0.9rem' }}>Read Full Article on The Federal <i className="fas fa-external-link-alt" style={{ marginLeft: '0.3rem' }}></i></span>
                </div>
              </div>
            </a>
            <div className="initiatives-related-list">
              <div className="init-row-item">
                <div className="init-icon-wrap"><i className="fas fa-hand-holding-medical"></i></div>
                <div className="init-text-wrap">
                  <h5>இலவச மருத்துவ ஆலோசனை மற்றும் பரிசோதனை முகாம்கள்</h5>
                  <p>திருச்செங்கோடு தொகுதி தவெக சார்பில் வார்டு வாரியாக மாபெரும் இலவச பன்னோக்கு மருத்துவ முகாம்கள் தொடர்ந்து நடத்தப்படுகின்றன.</p>
                </div>
              </div>
              <div className="init-row-item">
                <div className="init-icon-wrap"><i className="fas fa-tint"></i></div>
                            <div className="init-text-wrap">
                  <h5>நீர்நிலை பாதுகாப்பு & ஏரிகள் தூர்வாரும் பணிகள்</h5>
                  <p>திருச்செங்கோட்டின் முக்கிய நீர்நிலைகளான கைலாசம்பாளையம், எலாச்சிபாளையம் ஓடைகள் தூர்வாரப்பட்டு கரைகள் பலப்படுத்தப்பட்டுள்ளன.</p>
                </div>
              </div>
              <div className="init-row-item">
                <div className="init-icon-wrap"><i className="fas fa-tree"></i></div>
                <div className="init-text-wrap">
                  <h5>பசுமை திருச்செங்கோடு மரக்கன்றுகள் நடும் இயக்கம்</h5>
                  <p>சுற்றுச்சூழலை பாதுகாக்க திருச்செங்கோடு குடியிருப்பு பகுதிகளில் 10,000-க்கும் மேற்பட்ட மரக்கன்றுகள் நடும் இயக்கம்.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. VIDEO CENTER */}
      <section className="video-center-section section-padding" id="videos" style={{ backgroundColor: '#0d0103', color: '#fff' }}>
        <div className="container">
          <div className="category-ribbon" style={{ backgroundColor: '#1a0307', borderLeftColor: 'var(--secondary)' }}>
            <h3 style={{ color: '#fff' }}>தவெக காணொளிகள் & பேட்டிகள்</h3>
            <span className="ribbon-decor" style={{ color: 'var(--secondary)' }}>Video Streaming Center</span>
          </div>
          <div className="video-center-layout">
            <div className="main-video-showcase">
              <div className="iframe-container" id="video-container-wrapper">
                {activeVideo && isUploadedFile(activeVideo.video_url) ? (
                  <video
                    key={activeVideo.id}
                    src={resolveUrl(activeVideo.video_url)}
                    controls
                    autoPlay
                    style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#000' }}
                  >
                    Your browser does not support the video tag.
                  </video>
                ) : activeVideo ? (
                  <iframe
                    key={activeVideo.id}
                    id="video-player-frame"
                    src={`https://www.youtube.com/embed/${getYouTubeId(activeVideo.video_url)}`}
                    allowFullScreen
                    title={activeVideo[`title_${currentLang}`] || activeVideo.title_ta}
                    style={{ border: 'none', width: '100%', height: '100%' }}
                  ></iframe>
                ) : (
                  <iframe id="video-player-frame" src="https://www.youtube.com/embed/s4a47eu-SIE" allowfullscreen title="Fallback player"></iframe>
                )}
              </div>
              <h4 id="video-playing-title" style={{ marginTop: '1rem', color: '#fff', fontFamily: 'var(--font-title)', fontSize: '1.25rem' }}>
                {activeVideo ? activeVideo[`title_${currentLang}`] : "Dr. K. G. Arunraj | Latest Interview"}
              </h4>
            </div>
            <div className="video-playlist-sidebar">
              <div className="playlist-header">
                <h4><i className="fas fa-list-ul"></i> More Videos</h4>
              </div>
              <div className="playlist-items" id="video-list-sidebar">
                {videos.map(item => (
                  <div className={`video-item-row${activeVideo?.id === item.id ? ' active' : ''}`} key={item.id} onClick={() => setActiveVideo(item)} style={{ cursor: 'pointer' }}>
                    <div className="video-item-thumb-wrap">
                      <img className="video-item-thumb" src={item.thumbnail_url ? (item.thumbnail_url.startsWith('/uploads/') ? 'http://localhost:8000' + item.thumbnail_url : item.thumbnail_url) : (item.video_url?.startsWith('/uploads/') ? '/images/tvklogo.png' : `https://img.youtube.com/vi/${getYouTubeId(item.video_url)}/0.jpg`)} alt="Video Thumbnail" referrerpolicy="no-referrer" />
                    </div>
                    <div className="video-item-info">
                      <h5 className="video-item-title">{item[`title_${currentLang}`]}</h5>
                      <span className="video-item-duration">{formatDate(item.date, currentLang)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12. CITIZEN VOICES */}
      <section className="citizen-voices-section section-padding" id="voices" style={{ backgroundColor: 'var(--bg-card)' }}>
        <div className="container">
          <div className="category-ribbon">
            <h3>மக்கள் குரல் & சான்றுகள்</h3>
            <span className="ribbon-decor">Citizen Testimonials</span>
          </div>
          <div className="voices-slider-container">
            <div className="voices-grid">
              <div className="voice-card">
                <div className="voice-rating"><i className="fas fa-star"></i><i className="fas fa-star"></i><i className="fas fa-star"></i><i className="fas fa-star"></i><i className="fas fa-star"></i></div>
                <p className="voice-text">"குடிநீர் பிரச்சனைகாக நான் மனு அளித்த 10 நாட்களில் எங்கள் தெருவிற்கு புதிய குடிநீர் இணைப்பு வழங்கப்பட்டு குடிநீர் தட்டுப்பாடு முழுமையாக தீர்க்கப்பட்டது. எம்.எல்.ஏ அலுவலகத்திற்கு எனது மனமார்ந்த நன்றி!"</p>
                <div className="voice-author">
                  <div className="author-info">
                    <h5>இரா. சுப்பிரமணியன்</h5>
                    <span>முடிச்சூர் குடியிருப்பு சங்கம்</span>
                  </div>
                </div>
              </div>
              <div className="voice-card">
                <div className="voice-rating"><i className="fas fa-star"></i><i className="fas fa-star"></i><i className="fas fa-star"></i><i className="fas fa-star"></i><i className="fas fa-star"></i></div>
                <p className="voice-text">"திருச்செங்கோட்டில் அமைக்கப்பட்டுள்ள தவெக இலவச அரசுத் தேர்வு பயிலகம் ஏழை மாணவர்களுக்கு ஒரு வரப்பிரசாதம். இங்கு சிறந்த புத்தகங்களும் பயிற்சியும் இலவசமாக வழங்கப்படுகிறது."</p>
                <div className="voice-author">
                  <div className="author-info">
                    <h5>அ. கவிதா</h5>
                    <span>TNPSC தேர்வர், திருச்செங்கோடு</span>
                  </div>
                </div>
              </div>
              <div className="voice-card">
                <div className="voice-rating"><i className="fas fa-star"></i><i className="fas fa-star"></i><i className="fas fa-star"></i><i className="fas fa-star"></i><i className="fas fa-star"></i></div>
                <p className="voice-text">"மழைக்காலங்களில் எங்கள் பகுதியில் வெள்ளநீர் தேங்குவது வழக்கம். இந்த ஆண்டு பருவமழைக்கு முன்னதாகவே வடிகால் தூர்வாரப்பட்டதால் வெள்ள அபாயம் முற்றிலும் தவிர்க்கப்பட்டது."</p>
                <div className="voice-author">
                  <div className="author-info">
                    <h5>கே. ரமேஷ்</h5>
                    <span>கைலாசம்பாளையம் குடியிருப்பாளர்</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 13. DATA HIGHLIGHTS DASHBOARD PANEL */}
      <section className="stats-banner section-padding" id="data-highlights">
        <div className="container">
          <div className="text-center" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '2.25rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.5rem' }}>தொகுதி வளர்ச்சிப் புள்ளிவிபரங்கள்</h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>திருச்செங்கோடு சட்டமன்ற தொகுதியில் தவெக மக்களின் சாதனைகள் மற்றும் சேவைகளின் புள்ளி விபரங்கள்.</p>
          </div>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-icon"><i className="fas fa-users"></i></div>
              <div className="stat-number" id="stat-votes">50,000+</div>
              <div className="stat-label">உறுப்பினர் சேர்க்கை</div>
            </div>
            <div className="stat-item">
              <div className="stat-icon"><i className="fas fa-tasks"></i></div>
              <div className="stat-number" id="stat-projects">12+</div>
              <div className="stat-label">தொகுதி வளர்ச்சி திட்டங்கள்</div>
            </div>
            <div className="stat-item">
              <div className="stat-icon"><i className="fas fa-hand-holding-heart"></i></div>
              <div className="stat-number" id="stat-grievance">1,200+</div>
              <div className="stat-label">தீர்க்கப்பட்ட மனுக்கள்</div>
            </div>
            <div className="stat-item">
              <div className="stat-icon"><i className="fas fa-hospital-user"></i></div>
              <div className="stat-number" id="stat-margin">10,000+</div>
              <div className="stat-label">மருத்துவ முகாம் பயனாளிகள்</div>
            </div>
          </div>
        </div>
      </section>

      {/* 14. BIOGRAPHY AND ABOUT MINISTER */}
      <section className="mla-profile-section section-padding" id="about" style={{ borderBottom: '1px solid var(--border-color)' }}>
        <div className="container profile-layout">
          <div className="profile-media">
            <div className="profile-img-backdrop"></div>
            <div className="profile-img-frame">
              <img className="profile-image" id="profile-mla-img" src="images/arunraj.png" alt="Dr. K. G. Arunraj Profile" referrerpolicy="no-referrer" />
            </div>
          </div>
          <div className="profile-content">
            <h3 data-i18n="about_badge">மாண்புமிகு அமைச்சர் & திருச்செங்கோடு சட்டமன்ற உறுப்பினர்</h3>
            <h2 data-i18n="profile_mla_name">டாக்டர் கே. ஜி. அருண்ராஜ்</h2>
            <div className="profile-subtitle" data-i18n="profile_mla_title">
              வணிகவரி மற்றும் பதிவுத் துறை அமைச்சர் & திருச்செங்கோடு சட்டமன்ற உறுப்பினர்
            </div>
            <div className="profile-bio">
              <p data-i18n="profile_mla_bio_1">டாக்டர் கே. ஜி. அருண்ராஜ் (Ex-IRS, MBBS) அவர்கள் மாண்புமிகு தமிழக அரசின் வணிகவரி மற்றும் பதிவுத் துறை அமைச்சராகவும், திருச்செங்கோடு சட்டமன்ற தொகுதி உறுப்பினராகவும் (MLA) மக்கள் பணியாற்றி வருகிறார். சிவில் சர்வீசஸ் மற்றும் அரசுத்துறையில் 15 ஆண்டுகள் பணியாற்றிய நிர்வாக அனுபவத்தின் அடிப்படையில், வணிகவரி மற்றும் பத்திரப்பதிவுத்துறையை நவீனப்படுத்தி, தொகுதி வளர்ச்சிப் பணிகளை முன்னெடுத்து வருகிறார்.</p>
              <p data-i18n="profile_mla_bio_2">அரசு மருத்துவமனைகளில் பன்னோக்கு சிறப்பு சிகிச்சை பிரிவுகளை மேம்படுத்தல், கூட்டுறவு கைத்தறி நெசவாளர் குடும்பங்களுக்கு சூரிய சக்தி நவீன கருவிகள் வழங்குதல், நாமக்கல் மாவட்ட இளைஞர்களுக்கான இலவச சிவில் சர்வீசஸ் அகாடமி அமைத்தல் மற்றும் பத்திரப்பதிவை இடைத்தரகர்கள் இன்றி எளிமையாக்குதல் ஆகியவற்றில் தீவிர கவனம் செலுத்தி வருகிறார்.</p>
            </div>
            <div className="key-highlights-grid">
              <div className="highlight-card">
                <div className="highlight-icon"><i className="fas fa-landmark"></i></div>
                <div className="highlight-text">
                  <h5 data-i18n="highlight_1_title">வணிகவரி & பத்திரப்பதிவு</h5>
                  <p data-i18n="highlight_1_desc">டிஜிட்டல் e-வரி தாக்கல் மற்றும் பத்திரப்பதிவு சீர்திருத்தங்கள்.</p>
                </div>
              </div>
              <div className="highlight-card">
                <div className="highlight-icon"><i className="fas fa-hands-helping"></i></div>
                <div className="highlight-text">
                  <h5 data-i18n="highlight_2_title">திருச்செங்கோடு எம்.எல்.ஏ</h5>
                  <p data-i18n="highlight_2_desc">திருச்செங்கோடு தொகுதி மக்களின் தேவைகளுக்கு முன்னுரிமை அளித்து மக்கள் பணியாற்றுதல்.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 15. CITIZEN PETITION / GRIEVANCE PORTAL */}
      <section className="grievance-section section-padding" id="grievance" style={{ backgroundColor: 'var(--bg-card)' }}>
        <div className="container grievance-layout">
          <div className="grievance-intro">
            <h2>{t.grievance_title}</h2>
            <p>{t.grievance_subtitle}</p>
            <div className="grievance-benefits">
              <div className="benefit-item">
                <span className="benefit-bullet">1</span>
                <span className="benefit-text">{t.griev_step_1}</span>
              </div>
              <div className="benefit-item">
                <span className="benefit-bullet">2</span>
                <span className="benefit-text">{t.griev_step_2}</span>
              </div>
              <div className="benefit-item">
                <span className="benefit-bullet">3</span>
                <span className="benefit-text">{t.griev_step_3}</span>
              </div>
            </div>
          </div>
          <div className="grievance-form-card">
            {grievanceStatus?.success ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <i className="fas fa-check-circle" style={{ fontSize: '3rem', color: '#27ae60', marginBottom: '1rem', display: 'block' }}></i>
                <h3 style={{ color: '#27ae60', marginBottom: '0.5rem' }}>Grievance Submitted Successfully!</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Tracking ID: <strong>{grievanceStatus.trackingId}</strong></p>
                <button className="btn-submit" onClick={() => setGrievanceStatus(null)}>Submit Another</button>
              </div>
            ) : (
              <form id="grievance-form" onSubmit={handleGrievanceSubmit}>
                {grievanceStatus?.error && <div className="custom-alert" style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626', padding: '0.75rem 1rem', borderRadius: 6, marginBottom: '1rem' }}>{grievanceStatus.error}</div>}
                <div className="form-group">
                  <label className="form-label">{t.form_name}</label>
                  <input type="text" className="form-input" required placeholder={t.form_name} value={grievanceForm.name} onChange={e => setGrievanceForm({ ...grievanceForm, name: e.target.value })} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t.form_phone}</label>
                    <input type="tel" className="form-input" required placeholder={t.form_phone} value={grievanceForm.phone} onChange={e => setGrievanceForm({ ...grievanceForm, phone: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t.form_email}</label>
                    <input type="email" className="form-input" placeholder={t.form_email} value={grievanceForm.email} onChange={e => setGrievanceForm({ ...grievanceForm, email: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t.form_ward}</label>
                    <select className="form-input" required value={grievanceForm.ward} onChange={e => setGrievanceForm({ ...grievanceForm, ward: e.target.value })}>
                      <option value="" disabled>{currentLang === 'en' ? 'Select Ward' : 'வார்டை தேர்வு செய்க'}</option>
                      <option value="Ward 12 (Tiruchengodu Town)">{currentLang === 'en' ? 'Ward 12 (Tiruchengodu Town)' : 'வார்டு 12 (திருச்செங்கோடு நகரம்)'}</option>
                      <option value="Ward 14 (Kailasampalayam)">{currentLang === 'en' ? 'Ward 14 (Kailasampalayam)' : 'வார்டு 14 (கைலாசம்பாளையம்)'}</option>
                      <option value="Ward 18 (Mallasamudram)">{currentLang === 'en' ? 'Ward 18 (Mallasamudram)' : 'வார்டு 18 (மல்லசமுத்திரம்)'}</option>
                      <option value="Ward 20 (Elachipalayam)">{currentLang === 'en' ? 'Ward 20 (Elachipalayam)' : 'வார்டு 20 (எலச்சிபாளையம்)'}</option>
                      <option value="Ward 22 (Kokkarayanpettai)">{currentLang === 'en' ? 'Ward 22 (Kokkarayanpettai)' : 'வார்டு 22 (கொக்கராயன்பேட்டை)'}</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t.form_type}</label>
                    <select className="form-input" required value={grievanceForm.type} onChange={e => setGrievanceForm({ ...grievanceForm, type: e.target.value })}>
                      <option value="" disabled>{currentLang === 'en' ? 'Select Issue Type' : 'வகை'}</option>
                      <option value="Drinking Water">{currentLang === 'en' ? 'Drinking Water' : 'குடிநீர் தட்டுப்பாடு'}</option>
                      <option value="Roads & Traffic">{currentLang === 'en' ? 'Roads & Traffic' : 'சாலை சீரமைப்பு'}</option>
                      <option value="Sewage & Drainage">{currentLang === 'en' ? 'Sewage & Drainage' : 'பாதாள சாக்கடை / கழிவுநீர்'}</option>
                      <option value="Street Lighting">{currentLang === 'en' ? 'Street Lighting' : 'தெருவிளக்கு பழுது'}</option>
                      <option value="Garbage Clearance">{currentLang === 'en' ? 'Garbage Clearance' : 'குப்பை அகற்றுதல்'}</option>
                      <option value="Others">{currentLang === 'en' ? 'Others' : 'இதர குறைகள்'}</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{t.form_desc}</label>
                  <textarea className="form-input" rows="4" required placeholder={currentLang === 'en' ? "Describe your issue in detail..." : "குறைகளை விரிவாக விவரிக்கவும்..."} value={grievanceForm.description} onChange={e => setGrievanceForm({ ...grievanceForm, description: e.target.value })}></textarea>
                </div>
                <button type="submit" className="btn-submit" disabled={submittingGrievance}>
                  <i className="fas fa-paper-plane"></i> <span>{submittingGrievance ? 'Submitting...' : t.form_submit}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 15B. DYNAMIC CONTACT SECTION */}
      <section className="contact-section section-padding" id="contact" style={{ backgroundColor: 'var(--bg-card)', borderTop: '1px solid var(--border-color)', padding: '4rem 0' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem', alignItems: 'start' }}>
          <div className="contact-info-block">
            <h2 style={{ fontSize: '2rem', color: 'var(--primary)', fontWeight: 800, marginBottom: '0.5rem' }}>Contact Office</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.6 }}>Feel free to reach out to us at our constituency office or via any of our online channels.</p>
            <div className="contact-details-grid" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ backgroundColor: 'rgba(122, 12, 26, 0.1)', color: 'var(--primary)', width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className="fas fa-user-tie"></i>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>Editor / Representative</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-color)' }}>Dr. K. G. Arunraj</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ backgroundColor: 'rgba(122, 12, 26, 0.1)', color: 'var(--primary)', width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className="fas fa-map-marker-alt"></i>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>Address</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-color)' }}>No. 46, South Car Street, Tiruchengodu, Namakkal - 637211</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ backgroundColor: 'rgba(122, 12, 26, 0.1)', color: 'var(--primary)', width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className="fas fa-phone-alt"></i>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>Phone Numbers</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-color)' }}>
                    <a href="tel:+914288252444">+91 4288 252 444</a>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ backgroundColor: 'rgba(122, 12, 26, 0.1)', color: 'var(--primary)', width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className="fas fa-envelope"></i>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>Email Address</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-color)' }}><a href="mailto:tiruchengodu.mla@tvk.org.in">tiruchengodu.mla@tvk.org.in</a></div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ backgroundColor: 'rgba(122, 12, 26, 0.1)', color: 'var(--primary)', width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className="fas fa-globe"></i>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>Website</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-color)' }}><a href="https://www.tvk-tiruchengodu.org.in" target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>www.tvk-tiruchengodu.org.in</a></div>
                </div>
              </div>
            </div>
          </div>
          <div className="contact-map-block" style={{ height: 400, backgroundColor: '#f1f5f9', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-md)' }}>
            <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3908.4!2d77.8967!3d11.3791!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTHCsDIyJzQ0LjgiTiA3N8KwNTMnNDguMSJF!5e0!3m2!1sen!2sin!4v1234567890" style={{ border: 0, width: '100%', height: '100%', minHeight: 400 }} allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Office Location"></iframe>
          </div>
        </div>
      </section>
    </>
  );
}
