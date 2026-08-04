import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import api from '../services/api';

const CATEGORIES = [
  'All',
  'Constituency Work',
  'Welfare Activities',
  'Press Releases',
  'Greetings & Wishes',
  'Official Events',
  'Party Activities',
  'Party Alliance',
  'Governance',
];

const getCategoryTamil = (cat) => {
  const map = {
    "Constituency Work": "தொகுதி பணிகள்",
    "Welfare Activities": "நலத்திட்ட உதவிகள்",
    "Press Releases": "அறிக்கைகள்",
    "Greetings & Wishes": "வாழ்த்துக்கள்",
    "Official Events": "அதிகாரப்பூர்வ நிகழ்வுகள்",
    "Party Activities": "கட்சி செயல்பாடுகள்",
    "Party Alliance": "கூட்டணி",
    "Governance": "நிர்வாகம்"
  };
  return map[cat] || cat;
};

export default function News() {
  const { t, currentLang } = useApp();
  const navigate = useNavigate();
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  const fetchNews = useCallback(async () => {
    try {
      const res = await api.get('/news');
      setNews(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load news:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const filtered = news.filter(item => {
    const matchCat = activeCategory === 'All' || item.category === activeCategory;
    const titleText = item[`title_${currentLang}`] || '';
    const contentText = item[`content_${currentLang}`] || '';
    const matchSearch = !search ||
      titleText.toLowerCase().includes(search.toLowerCase()) ||
      contentText.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const fmt = (d) => {
    if (!d) return '';
    const dateObj = new Date(d);
    if (isNaN(dateObj.getTime())) return '';
    return dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div style={{ minHeight: '80vh', backgroundColor: 'var(--bg-color)', paddingTop: '2rem' }}>
      <div className="container">
        {/* Page Header */}
        <div className="category-ribbon-premium" style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-title)', fontSize: '2rem', color: 'var(--primary)', margin: 0 }}>
            {t.nav_news}
          </h1>
          <div className="ribbon-actions">
            <input
              type="text"
              className="search-input"
              placeholder={t.search_placeholder}
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ padding: '0.4rem 0.8rem', borderRadius: 4, border: '1px solid var(--border-color)', fontSize: '0.85rem' }}
            />
          </div>
        </div>

        {/* Category Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`filter-tab${activeCategory === cat ? ' active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat === 'All' ? (currentLang === 'en' ? 'All' : 'அனைத்தும்') : (currentLang === 'en' ? cat : getCategoryTamil(cat))}
            </button>
          ))}
        </div>

        {/* News Grid */}
        {loading ? (
          <div className="loading-placeholder">Loading news...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
            <i className="fas fa-newspaper" style={{ fontSize: '3rem', marginBottom: '1rem', display: 'block' }}></i>
            {currentLang === 'en' ? 'No news found.' : 'செய்திகள் இல்லை.'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem', paddingBottom: '3rem' }}>
            {filtered.map(item => (
              <div
                className="news-card"
                key={item.id}
                onClick={() => navigate(`/news/${item.id}`)}
                style={{ background: 'var(--bg-card)', borderRadius: 8, overflow: 'hidden', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)', transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
              >
                {item.image_url && (
                  <div style={{ height: 200, overflow: 'hidden' }}>
                    <img src={item.image_url} alt={item[`title_${currentLang}`]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} referrerPolicy="no-referrer" />
                  </div>
                )}
                <div style={{ padding: '1rem' }}>
                  <span className="badge badge-primary" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>
                    {currentLang === 'en' ? item.category : getCategoryTamil(item.category)}
                  </span>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', lineHeight: 1.4, color: 'var(--text-color)' }}>
                    {item[`title_${currentLang}`]}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                    {item[`content_${currentLang}`]?.substring(0, 120)}...
                  </p>
                  <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <i className="far fa-calendar-alt"></i>
                    {fmt(item.date)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
