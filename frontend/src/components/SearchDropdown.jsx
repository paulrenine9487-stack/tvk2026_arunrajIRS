import React, { useContext, useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppContext } from '../AppContext';

export default function SearchDropdown() {
  const { allNews, currentLang, getCategoryTamil, formatDateString, t } = useContext(AppContext);
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Debounced search logic
  useEffect(() => {
    if (!query.trim()) {
      setMatches([]);
      return;
    }

    const timer = setTimeout(() => {
      const q = query.trim().toLowerCase();
      const filtered = allNews.filter(item => {
        const titleEn = (item.title_en || "").toLowerCase();
        const titleTa = (item.title_ta || "").toLowerCase();
        const contentEn = (item.content_en || "").toLowerCase();
        const contentTa = (item.content_ta || "").toLowerCase();
        const category = (item.category || "").toLowerCase();
        const tags = (item.tags || "").toLowerCase();
        const seoTitle = (item.seo_title || "").toLowerCase();
        const reporter = (item.reporter_name || "").toLowerCase();

        return titleEn.includes(q) ||
               titleTa.includes(q) ||
               contentEn.includes(q) ||
               contentTa.includes(q) ||
               category.includes(q) ||
               tags.includes(q) ||
               seoTitle.includes(q) ||
               reporter.includes(q);
      });
      setMatches(filtered);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, allNews]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleItemClick = (id) => {
    setShowDropdown(false);
    setQuery('');
    navigate(`/news/${id}`);
  };

  const handleEnterOrViewAll = (e) => {
    if (e) e.preventDefault();
    setShowDropdown(false);
    
    if (location.pathname === '/') {
      // Trigger search filter directly on homepage
      const event = new CustomEvent('tvk_home_search', { detail: query });
      window.dispatchEvent(event);
    } else {
      // Redirect to homepage with search query param
      navigate(`/?search=${encodeURIComponent(query)}`);
    }
  };

  const handleClearSearch = (e) => {
    e.preventDefault();
    setQuery('');
    setShowDropdown(false);
    if (location.pathname === '/') {
      const event = new CustomEvent('tvk_home_search', { detail: '' });
      window.dispatchEvent(event);
    }
  };

  const limit = 8;
  const displayItems = matches.slice(0, limit);

  return (
    <div className="search-box-wrap" ref={dropdownRef} style={{ position: 'relative' }}>
      <input 
        type="text" 
        className="search-input" 
        id="news-search" 
        placeholder={t.search_placeholder || 'Search...'}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setShowDropdown(true);
        }}
        onFocus={() => {
          if (query.trim()) setShowDropdown(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setShowDropdown(false);
          } else if (e.key === 'Enter') {
            handleEnterOrViewAll();
          }
        }}
      />
      <i className="fas fa-search search-icon" style={{ cursor: 'pointer' }} onClick={() => handleEnterOrViewAll()}></i>

      {showDropdown && query.trim() && (
        <div 
          className="search-results-dropdown notranslate" 
          translate="no" 
          style={{ display: 'block' }}
        >
          {matches.length === 0 ? (
            <div className="search-no-results">
              <div className="search-no-results-title">
                {currentLang === 'en' ? 'No news or updates found.' : 'செய்திகள் எதுவும் கிடைக்கவில்லை.'}
              </div>
              <div className="search-no-results-tips">
                {currentLang === 'en' ? (
                  <>Try another keyword or <a href="#" onClick={handleClearSearch}>View all news</a></>
                ) : (
                  <>வேறு வார்த்தையை முயலவும் அல்லது <a href="#" onClick={handleClearSearch}>அனைத்து செய்திகளையும் பார்க்கவும்</a></>
                )}
              </div>
            </div>
          ) : (
            <>
              {displayItems.map(item => (
                <div 
                  key={item.id} 
                  className="search-result-item"
                  onClick={() => handleItemClick(item.id)}
                >
                  <img 
                    className="search-result-thumb" 
                    src={item.image_url || '/images/welcome.jpg'} 
                    alt="Thumbnail" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="search-result-info">
                    <h5 className="search-result-title">{item[`title_${currentLang}`]}</h5>
                    <div className="search-result-meta">
                      <span className="search-result-badge">
                        {currentLang === 'en' ? item.category : getCategoryTamil(item.category)}
                      </span>
                      <span><i className="far fa-calendar-alt"></i> {formatDateString(item.date)}</span>
                    </div>
                    <p className="search-result-desc">{item[`content_${currentLang}`]}</p>
                  </div>
                </div>
              ))}

              {matches.length > limit && (
                <div className="search-results-footer">
                  <a href="#" onClick={handleEnterOrViewAll}>
                    {currentLang === 'en' 
                      ? `View All Results (${matches.length})` 
                      : `அனைத்து முடிவுகளையும் காண்க (${matches.length})`}
                  </a>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
