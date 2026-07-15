import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../AppContext';
import api from '../services/api';

export default function Navbar() {
  const { currentLang, toggleLang, t, siteConfig, isDarkMode, toggleDarkMode } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [breakingNews, setBreakingNews] = useState('Loading breaking announcements...');
  const [announcements, setAnnouncements] = useState('Special lake de-siltation works launched in Namakkal district!');
  const [search, setSearch] = useState('');
  const [liveTime, setLiveTime] = useState('');

  // Live time update
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
      setLiveTime(now.toLocaleDateString('en-US', options));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch breaking news for ticker
  useEffect(() => {
    const fetchBreaking = async () => {
      try {
        const res = await api.get('/news');
        const data = Array.isArray(res.data) ? res.data : [];
        const breaking = data.filter(n => n.is_breaking);
        if (breaking.length > 0) {
          setBreakingNews(breaking.map(n => n[`title_${currentLang}`] || n.title_ta).join(' • TVK • '));
        } else {
          setBreakingNews(
            currentLang === 'en'
              ? 'Tiruchengodu MLA Minister Dr. K. G. Arunraj inspects Tiruchengodu cooperative handloom weaver workspaces • TVK Membership camp registers 45,000+ new members in Namakkal district'
              : 'திருச்செங்கோடு சட்டமன்ற உறுப்பினர் மற்றும் அமைச்சர் டாக்டர் கே. ஜி. அருண்ராஜ் ஆய்வு • தவெக உறுப்பினர் சேர்க்கை 45,000+ புதிய உறுப்பினர்கள்'
          );
        }
        // announcements ticker
        const recent = data.slice(0, 5);
        if (recent.length > 0) {
          setAnnouncements(recent.map(n => n[`title_${currentLang}`] || n.title_ta).join(' • '));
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
      {/* 1. TOP UTILITY BAR */}
      <div className="top-bar">
        <div className="container top-bar-content">
          <div className="top-bar-left">
            <span className="live-time" id="live-time-node">{liveTime}</span>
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
            <button className="theme-toggle" id="theme-toggle-btn" title="Toggle Dark/Light Mode" onClick={toggleDarkMode}>
              <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>
          </div>
        </div>
      </div>

      {/* 2. BREAKING NEWS TICKER */}
      <div className="ticker-wrap">
        <div className="ticker-title">🏆 {t.breaking_news}</div>
        <div className="ticker-marquee">
          <span id="marquee-text">{breakingNews}</span>
        </div>
      </div>

      {/* 3. MAIN HEADER - Dark Maroon with English Title */}
      <header className="main-header main-header-dark">
        <div className="container header-content">
          {/* Brand Area: Candidate Photo + Party Title */}
          <div className="brand-area" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <img
              src="/images/arunraj.png"
              alt="Candidate Dr. K. G. Arunraj"
              className="brand-candidate-photo"
            />
            <div className="brand-text">
              <h1 id="brand-title" className="brand-title-en">
                {currentLang === 'en' ? 'Tamilaga Vettri Kazhagam (TVK) - Tiruchengodu' : 'தமிழக வெற்றி கழகம் (தவெக)'}
              </h1>
              <p id="brand-sub" className="brand-subtitle-en">
                {currentLang === 'en' ? 'Minister for Commercial Taxes & Registration & Tiruchengodu MLA' : siteConfig.mla_title_ta}
              </p>
            </div>
          </div>

          {/* Header Right: Search + TVK Logo */}
          <div className="header-right-new">
            <div className="header-search-area">
              <div className="search-box-wrap">
                <input
                  type="text"
                  className="search-input search-input-dark"
                  placeholder={t.search_placeholder || 'Search updates...'}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  onKeyDown={handleSearchSubmit}
                  id="navbar-search"
                />
                <i className="fas fa-search search-icon" style={{ color: 'var(--text-muted)' }}></i>
              </div>
            </div>
            <div className="tvk-logo-header-wrap">
              <img className="tvk-logo-header" src="/images/tvklogo.png" alt="TVK Party Logo" />
            </div>
          </div>
        </div>
      </header>

      {/* 4. STICKY NAVIGATION BAR */}
      <nav className="navbar navbar-en-style">
        <div className="container nav-links-container">
          <button className="mobile-menu-toggle" id="menu-toggle-btn" onClick={() => setMenuOpen(!menuOpen)} title="Toggle Navigation Menu">
            <i className={`fas ${menuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>

          <div className={`nav-links${menuOpen ? ' mobile-active' : ''}`} id="nav-links-menu" style={{ position: 'static' }}>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#home')} className="nav-link-item active" style={{ cursor: 'pointer' }}>{currentLang === 'en' ? 'HOME' : t.nav_home}</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#news', 'Constituency Work')} className="nav-link-item" style={{ cursor: 'pointer' }}>{currentLang === 'en' ? 'CONSTITUENCY WORK' : 'தொகுதி பணிகள்'}</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#news', 'Welfare Activities')} className="nav-link-item" style={{ cursor: 'pointer' }}>{currentLang === 'en' ? 'WELFARE ACTIVITIES' : 'நலத்திட்ட உதவிகள்'}</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#news', 'Press Releases')} className="nav-link-item" style={{ cursor: 'pointer' }}>{currentLang === 'en' ? 'PRESS RELEASES' : 'அறிக்கைகள்'}</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#news', 'Greetings & Wishes')} className="nav-link-item" style={{ cursor: 'pointer' }}>{currentLang === 'en' ? 'GREETINGS & WISHES' : 'வாழ்த்துக்கள்'}</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#news', 'Official Events')} className="nav-link-item" style={{ cursor: 'pointer' }}>{currentLang === 'en' ? 'OFFICIAL EVENTS' : 'அதிகாரப்பூர்வ நிகழ்வுகள்'}</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#news', 'Party Activities')} className="nav-link-item" style={{ cursor: 'pointer' }}>{currentLang === 'en' ? 'PARTY ACTIVITIES' : 'கட்சி செயல்பாடுகள்'}</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#videos')} className="nav-link-item" style={{ cursor: 'pointer' }}>{currentLang === 'en' ? 'VIDEO FEEDS' : t.nav_videos}</span>
            </div>
            <div className="nav-item-dropdown">
              <span onClick={() => handleNavClick('#contact')} className="nav-link-item" style={{ cursor: 'pointer' }}>{currentLang === 'en' ? 'CONTACT US' : t.nav_contact}</span>
            </div>
          </div>

          {/* Nav Right (Grievance Button) */}
          <div className="nav-right" style={{ marginLeft: 'auto' }}>
            <button
              className="grievance-header-btn"
              onClick={() => handleNavClick('#grievance')}
              id="grievance-nav-btn"
              style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
            >
              <i className="far fa-edit"></i> <span>{t.nav_grievance || 'Grievance'}</span>
            </button>
          </div>
        </div>
      </nav>

      {/* 5. ANNOUNCEMENTS BAR (below navbar) */}
      <div className="announcements-bar" id="announcements-bar">
        <div className="container announcements-bar-content">
          <span className="announcements-label">{currentLang === 'en' ? 'ANNOUNCEMENTS' : 'அறிவிப்புகள்'}</span>
          <div className="announcements-ticker">
            <span id="announcements-text">{announcements}</span>
          </div>
          <button className="announcements-close" id="announcements-close-btn" onClick={e => {
            const bar = document.getElementById('announcements-bar');
            if (bar) bar.style.display = 'none';
          }}>✕</button>
        </div>
      </div>
    </>
  );
}
