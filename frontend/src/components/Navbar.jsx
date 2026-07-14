import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../AppContext';
import api from '../services/api';

export default function Navbar() {
  const { currentLang, toggleLang, t, siteConfig } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [breakingNews, setBreakingNews] = useState('Loading breaking announcements...');
  const [search, setSearch] = useState('');

  // Fetch breaking news for ticker
  useEffect(() => {
    const fetchBreaking = async () => {
      try {
        const res = await api.get('/news');
        const data = Array.isArray(res.data) ? res.data : [];
        const breaking = data.filter(n => n.is_breaking);
        if (breaking.length > 0) {
          setBreakingNews(breaking.map(n => n[`title_${currentLang}`] || n.title_ta).join(' • '));
        } else {
          setBreakingNews(currentLang === 'en' ? 'Welcome to TVK Tiruchengodu Constituency Portal' : 'தமிழக வெற்றி கழகம் திருச்செங்கோடு தொகுதிக்கு தங்களை வரவேற்கிறோம்');
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchBreaking();
  }, [currentLang]);

  const handleNavClick = (hash, category = null) => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      // Wait for navigation to complete before scrolling
      setTimeout(() => {
        if (category && window.filterNewsByCategory) {
          window.filterNewsByCategory(category);
        } else {
          const el = document.querySelector(hash);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 500);
    } else {
      if (category && window.filterNewsByCategory) {
        window.filterNewsByCategory(category);
      } else {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter') {
      // If we have a news search input on the Home page, we can trigger it
      const homeSearch = document.getElementById('news-search');
      if (homeSearch) {
        homeSearch.value = search;
        const event = new Event('input', { bubbles: true });
        homeSearch.dispatchEvent(event);
      }
    }
  };

  return (
    <>
      {/* 1. SLIM TOP UTILITY BAR */}
      <div className="top-bar">
        <div className="container top-bar-content">
          <div className="top-bar-left">
            <span className="live-time" id="live-time-node">{new Date().toLocaleDateString(currentLang === 'en' ? 'en-US' : 'ta-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div className="top-bar-right">
            <div className="social-links">
              <a id="social-fb" href="https://www.facebook.com/people/Arunraaj-TVK/61579221207463/#" target="_blank" rel="noreferrer" title="Facebook"><i className="fab fa-facebook-f"></i></a>
              <a id="social-tw" href="https://x.com/arunraajkg" target="_blank" rel="noreferrer" title="Twitter"><i className="fab fa-twitter"></i></a>
              <a id="social-ig" href="https://www.instagram.com/arunraajkg/?hl=en" target="_blank" rel="noreferrer" title="Instagram"><i className="fab fa-instagram"></i></a>
              <a id="social-yt" href="https://www.youtube.com/results?search_query=arunraj+tvk" target="_blank" rel="noreferrer" title="YouTube"><i className="fab fa-youtube"></i></a>
            </div>
            <div className="utility-divider">|</div>
            <button className="lang-toggle notranslate" id="lang-toggle-btn" onClick={toggleLang}>
              {currentLang === 'ta' ? 'English' : 'தமிழ்'}
            </button>
          </div>
        </div>
      </div>

      {/* Breaking News Marquee Ticker */}
      <div className="ticker-wrap">
        <div className="ticker-title">{t.breaking_news}</div>
        <div className="ticker-marquee">
          <span id="marquee-text">{breakingNews}</span>
        </div>
      </div>

      {/* 2. MAIN HEADER BRANDING */}
      <header className="main-header">
        <div className="container header-content">
          <div className="brand-area" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <img src="/images/arunraj.png" alt="Candidate Dr. K. G. Arunraj" style={{ height: 80, width: 80, objectFit: 'cover', borderRadius: '50%', border: '3px solid var(--secondary)', boxShadow: 'var(--shadow-md)', flexShrink: 0 }} />
            <div className="brand-text">
              <h1 id="brand-title">தமிழக வெற்றி கழகம் (தவெக)</h1>
              <p id="brand-sub">திருச்செங்கோடு சட்டமன்ற தொகுதி & மாண்புமிகு அமைச்சரின் இணையதளம்</p>
            </div>
          </div>
          <div className="header-right-row">
            <div className="header-search-grow">
              <div className="search-box-wrap">
                <input
                  type="text"
                  className="search-input"
                  placeholder={t.search_placeholder}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  onKeyDown={handleSearchSubmit}
                />
                <i className="fas fa-search search-icon"></i>
              </div>
            </div>
            <div className="header-mobile-second-row">
              <div className="mla-right-logo-wrap-new">
                <img className="tvk-logo-circle" src="/images/tvklogo.png" alt="TVK Party Logo" />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 3. STICKY BRANDED NAVIGATION MENU */}
      <nav className="navbar">
        <div className="container nav-links-container">
          <button className="mobile-menu-toggle" id="menu-toggle-btn" onClick={() => setMenuOpen(!menuOpen)} title="Toggle Navigation Menu">
            <i className={`fas ${menuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>
          
          <div className={`nav-links${menuOpen ? ' mobile-active' : ''}`} id="nav-links-menu" style={{ position: 'static' }}>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#home')} className="active" style={{ cursor: 'pointer' }}>{t.nav_home}</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#news', 'Constituency Work')} style={{ cursor: 'pointer' }}>தொகுதி பணிகள்</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#news', 'Welfare Activities')} style={{ cursor: 'pointer' }}>நலத்திட்ட உதவிகள்</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#news', 'Press Releases')} style={{ cursor: 'pointer' }}>அறிக்கைகள்</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#news', 'Greetings & Wishes')} style={{ cursor: 'pointer' }}>வாழ்த்துக்கள்</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#news', 'Official Events')} style={{ cursor: 'pointer' }}>அதிகாரப்பூர்வ நிகழ்வுகள்</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#news', 'Party Activities')} style={{ cursor: 'pointer' }}>கட்சி செயல்பாடுகள்</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#videos')} style={{ cursor: 'pointer' }}>{t.nav_videos}</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#contact')} style={{ cursor: 'pointer' }}>{t.nav_contact}</span>
            </div>
          </div>

          <div className="nav-right">
            <span onClick={() => handleNavClick('#grievance')} className="action-btn-petition-compact" style={{ marginGrid: '10px', cursor: 'pointer' }}>
              <i className="far fa-edit"></i> <span>{t.nav_grievance}</span>
            </span>
          </div>
        </div>
      </nav>
    </>
  );
}
