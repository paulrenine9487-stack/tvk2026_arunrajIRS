import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../AppContext';

export default function Header() {
  const { currentLang, setCurrentLang, siteConfig } = useContext(AppContext);
  const [timeStr, setTimeStr] = useState('');

  // Live date-time ticker update
  useEffect(() => {
    const updateTime = () => {
      const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
      };
      const dateStr = new Date().toLocaleString(
        currentLang === 'en' ? 'en-US' : 'ta-IN', 
        options
      );
      setTimeStr(dateStr);
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [currentLang]);

  // Dark/Light Theme Handler
  const toggleTheme = () => {
    const isDark = document.body.classList.toggle('dark-theme');
    localStorage.setItem('tvk_theme', isDark ? 'dark' : 'light');
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('tvk_theme');
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-theme');
    }
  }, []);

  const toggleLanguage = () => {
    setCurrentLang(currentLang === 'en' ? 'ta' : 'en');
  };

  return (
    <header className="top-bar">
      <div className="container top-bar-container">
        <div className="top-bar-left">
          <i className="far fa-clock"></i>
          <span id="live-time-node">{timeStr}</span>
        </div>
        <div className="top-bar-right">
          <div className="social-links">
            <a href={siteConfig.facebook || '#'} target="_blank" rel="noreferrer" title="Facebook">
              <i className="fab fa-facebook-f"></i>
            </a>
            <a href={siteConfig.twitter || '#'} target="_blank" rel="noreferrer" title="Twitter">
              <i className="fab fa-twitter"></i>
            </a>
            <a href={siteConfig.instagram || '#'} target="_blank" rel="noreferrer" title="Instagram">
              <i className="fab fa-instagram"></i>
            </a>
            <a href={siteConfig.youtube || '#'} target="_blank" rel="noreferrer" title="YouTube">
              <i className="fab fa-youtube"></i>
            </a>
          </div>
          <div className="utility-divider">|</div>
          <button 
            className="lang-toggle notranslate" 
            id="lang-toggle-btn" 
            translate="no"
            onClick={toggleLanguage}
          >
            {currentLang === 'en' ? 'தமிழ்' : 'English'}
          </button>
          <button 
            className="theme-toggle" 
            id="theme-toggle-btn" 
            title="Toggle Dark/Light Mode"
            onClick={toggleTheme}
          >
            <i className="fas fa-moon"></i>
          </button>
        </div>
      </div>
    </header>
  );
}
