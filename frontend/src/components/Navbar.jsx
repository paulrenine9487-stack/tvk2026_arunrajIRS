import React, { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../AppContext';
import SearchDropdown from './SearchDropdown';

const newsCategories = [
  'Constituency Work',
  'Welfare Activities',
  'Press Releases',
  'Greetings & Wishes',
  'Official Events',
  'Party Activities'
];

export default function Navbar() {
  const { currentLang, siteConfig, t, setActiveCategoryFilter, getCategoryTamil } = useContext(AppContext);
  const [mobileActive, setMobileActive] = useState(false);
  const navigate = useNavigate();

  const handleBrandClick = () => {
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (hash) => {
    setMobileActive(false);
    
    if (window.location.pathname !== '/') {
      navigate('/');
      // Wait for navigation and then scroll
      setTimeout(() => {
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 300);
      return;
    }

    const element = document.getElementById(hash);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* 2. MAIN HEADER BRANDING */}
      <header className="main-header">
        <div className="container header-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          
          {/* Left Logo & Branding Details */}
          <div className="brand-area" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem' }} onClick={handleBrandClick}>
            <img 
              id="header-avatar" 
              src={siteConfig.mla_image_url || '/images/arunraj.png'} 
              alt="Candidate Dr. K. G. Arunraj" 
              style={{ height: '80px', width: '80px', objectFit: 'cover', borderRadius: '50%', border: '3px solid var(--secondary)', boxShadow: 'var(--shadow-md)', flexShrink: 0 }}
            />
            <div className="brand-text">
              <h1 id="brand-title" style={{ margin: 0 }}>{siteConfig[`party_name_${currentLang}`]}</h1>
              <p id="brand-sub" style={{ margin: 0 }}>{siteConfig[`mla_title_${currentLang}`]}</p>
            </div>
          </div>

          {/* Redesigned Right Section Layout Row */}
          <div className="header-right-row">
            {/* Search Bar - Flexible width */}
            <div className="header-search-grow">
              <SearchDropdown />
            </div>

            {/* Mobile Second Row Container (holds Grievance button and Vijay Sir photo) */}
            <div className="header-mobile-second-row">
              <button className="action-btn-petition-compact" onClick={() => handleNavClick('grievance')} style={{ border: 'none', cursor: 'pointer' }}>
                <i className="far fa-edit"></i> <span>{currentLang === 'en' ? 'Grievance' : 'மனுக்கள்'}</span>
              </button>

              {/* TVK Vijay Sir circular photo */}
              <div className="mla-right-logo-wrap-new" onClick={handleBrandClick} style={{ cursor: 'pointer' }}>
                <img 
                  className="tvk-logo-circle" 
                  src={siteConfig.leader_image_url || '/images/tvklogo.png'} 
                  alt="TVK Vijay Sir Circular Photo" 
                />
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* 3. STICKY BRANDED NAVIGATION MENU */}
      <nav className="navbar">
        <div className="container nav-menu-flex-container">
          <button 
            className="menu-toggle" 
            id="menu-toggle-btn" 
            title="Menu Drawer"
            onClick={() => setMobileActive(!mobileActive)}
          >
            <i className="fas fa-bars"></i>
          </button>
          
          <ul className={`nav-links ${mobileActive ? 'mobile-active' : ''}`} id="nav-links-menu">
            <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('home'); }}><i className="fas fa-home"></i> {t.nav_home}</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); setActiveCategoryFilter('Constituency Work'); handleNavClick('news'); }}><i className="fas fa-map-marked-alt"></i> {t.filter_constituency}</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); setActiveCategoryFilter('Welfare Activities'); handleNavClick('news'); }}><i className="fas fa-hand-holding-heart"></i> {t.filter_welfare}</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); setActiveCategoryFilter('Press Releases'); handleNavClick('news'); }}><i className="fas fa-bullhorn"></i> {t.filter_press}</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); setActiveCategoryFilter('Greetings & Wishes'); handleNavClick('news'); }}><i className="fas fa-star"></i> {t.filter_greetings}</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); setActiveCategoryFilter('Official Events'); handleNavClick('news'); }}><i className="fas fa-calendar-check"></i> {t.filter_official}</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); setActiveCategoryFilter('Party Activities'); handleNavClick('news'); }}><i className="fas fa-users"></i> {t.filter_party}</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('videos'); }}><i className="fas fa-video"></i> {t.nav_videos}</a></li>
            <li><a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('contact'); }}><i className="fas fa-envelope"></i> {t.nav_contact}</a></li>
            
            {/* Direct Link to Admin Login/Panel Dashboard */}
            <li className="admin-nav-item">
              <Link to="/login" className="admin-nav-btn" onClick={() => setMobileActive(false)}>
                <i className="fas fa-lock"></i> <span>{t.nav_admin}</span>
              </Link>
            </li>
          </ul>
        </div>
      </nav>
    </>
  );
}
