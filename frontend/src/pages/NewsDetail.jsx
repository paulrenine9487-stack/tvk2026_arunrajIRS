import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import api from '../services/api';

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

export default function NewsDetail() {
  const { id } = useParams();
  const { currentLang, t } = useApp();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [latestNews, setLatestNews] = useState([]);
  const [relatedNews, setRelatedNews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchArticleData = useCallback(async () => {
    try {
      const res = await api.get('/news');
      const allNews = Array.isArray(res.data) ? res.data : [];
      const item = allNews.find(n => n.id === id);
      setArticle(item);
      
      if (item) {
        // Sidebar Latest News (excluding current article)
        setLatestNews(allNews.filter(n => n.id !== id).slice(0, 4));
        
        // Related News (same category, excluding current)
        let related = allNews.filter(n => n.id !== id && n.category === item.category).slice(0, 4);
        if (related.length < 3) {
          related = allNews.filter(n => n.id !== id).slice(2, 6);
        }
        setRelatedNews(related);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchArticleData();
    window.scrollTo(0, 0);
  }, [fetchArticleData]);

  if (loading) {
    return <div className="loading-placeholder" style={{ padding: '5rem', textAlign: 'center' }}>Loading article details...</div>;
  }

  if (!article) {
    return (
      <main className="news-detail-page section-padding" style={{ backgroundColor: 'var(--bg-body)', padding: '4rem 0', minHeight: '60vh' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2>செய்தி கிடைக்கவில்லை / News not found.</h2>
          <Link to="/" style={{ color: 'var(--primary)', textDecoration: 'underline', marginTop: '1rem', display: 'inline-block' }}>Go back Home</Link>
        </div>
      </main>
    );
  }

  const categoryStr = currentLang === 'en' ? article.category : getCategoryTamil(article.category);
  const titleText = article[`title_${currentLang}`] || '';
  const contentText = article[`content_${currentLang}`] || '';

  return (
    <main className="news-detail-page section-padding" style={{ backgroundColor: 'var(--bg-body)', paddingTop: '2rem' }}>
      <div className="container news-detail-container" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* Left Column: Article Content */}
        <article className="news-article-content" style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '8px', boxShadow: 'var(--shadow-sm)' }}>
          {/* Breadcrumbs */}
          <div className="breadcrumbs" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            <Link to="/" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Home</Link> /{' '}
            <span id="breadcrumb-category">{categoryStr}</span> /{' '}
            <span id="breadcrumb-title" style={{ color: 'var(--text-color)' }}>{titleText.substring(0, 30)}...</span>
          </div>

          {/* Title */}
          <h1 id="detail-title" style={{ fontFamily: 'var(--font-title)', fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem', lineHeight: 1.3 }}>
            {titleText}
          </h1>

          {/* Meta Info */}
          <div className="article-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <span id="detail-date"><i className="far fa-calendar-alt"></i> {formatDate(article.date, currentLang)}</span> |{' '}
              <span><i className="far fa-user"></i> Admin</span>
            </div>
            {/* Share buttons */}
            <div className="share-buttons" style={{ display: 'flex', gap: '0.5rem' }}>
              <button style={{ border: '1px solid var(--border-color)', background: 'none', color: 'var(--text-color)', padding: '0.4rem 0.6rem', cursor: 'pointer', borderRadius: '4px' }} onClick={() => window.print()}><i className="fas fa-print"></i></button>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" style={{ background: '#3b5998', color: '#fff', padding: '0.4rem 0.6rem', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><i className="fab fa-facebook-f"></i></a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" style={{ background: '#1da1f2', color: '#fff', padding: '0.4rem 0.6rem', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><i className="fab fa-twitter"></i></a>
              <a href={`https://wa.me/?text=${encodeURIComponent(titleText + ' ' + window.location.href)}`} target="_blank" rel="noreferrer" style={{ background: '#25d366', color: '#fff', padding: '0.4rem 0.6rem', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><i className="fab fa-whatsapp"></i></a>
            </div>
          </div>

          {/* Featured Image */}
          {article.image_url && (
            <div style={{ marginBottom: '2rem' }}>
              <img id="detail-img" src={article.image_url} alt="Featured" style={{ width: '100%', height: 'auto', borderRadius: '8px', boxShadow: 'var(--shadow-sm)' }} referrerPolicy="no-referrer" />
            </div>
          )}

          {/* Content */}
          <div id="detail-content" style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--text-color)', marginBottom: '2rem' }}>
            {contentText.split(/\r?\n/).filter(para => para.trim() !== '').map((para, index) => (
              <p key={index} style={{ margin: '0 0 4px 0' }} dangerouslySetInnerHTML={{ __html: para }}></p>
            ))}
          </div>

          {/* Tags */}
          <div className="article-tags" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontWeight: 'bold', color: 'var(--text-color)' }}>Tags:</span>
            <span id="detail-category-tag" style={{ background: 'rgba(144,2,32,0.1)', color: 'var(--primary)', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem', border: '1px solid var(--primary)' }}>{categoryStr}</span>
          </div>
        </article>

        {/* Right Column: Sidebar */}
        <aside className="news-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="sidebar-widget" style={{ background: 'var(--bg-card)', borderRadius: '8px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
            <div className="category-ribbon" style={{ marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem' }}>சமீபத்திய செய்திகள்</h3>
              <span className="ribbon-decor" style={{ fontSize: '0.7rem' }}>Top News</span>
            </div>
            <div id="sidebar-latest-news" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {latestNews.map(item => (
                <div key={item.id} style={{ display: 'flex', gap: '1rem', cursor: 'pointer', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.8rem' }} onClick={() => navigate(`/news/${item.id}`)}>
                  <img src={item.image_url} style={{ width: 80, height: 60, objectFit: 'cover', borderRadius: 4 }} referrerPolicy="no-referrer" alt="" />
                  <div>
                    <h5 style={{ fontSize: '0.85rem', marginBottom: '0.3rem', lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', color: 'var(--text-color)' }}>
                      {item[`title_${currentLang}`]}
                    </h5>
                    <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 'bold' }}>{currentLang === 'en' ? item.category : getCategoryTamil(item.category)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Related News Row (Full Width) */}
      <div className="container" style={{ marginTop: '3rem' }}>
        <div className="category-ribbon" style={{ marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.5rem' }}>தொடர்புடைய செய்திகள்</h3>
          <span className="ribbon-decor" style={{ fontSize: '0.8rem' }}>Related News</span>
        </div>
        <div id="related-news-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {relatedNews.map(item => (
            <div key={item.id} style={{ background: 'var(--bg-card)', borderRadius: 8, overflow: 'hidden', boxShadow: 'var(--shadow-sm)', cursor: 'pointer', border: '1px solid var(--border-color)', transition: 'transform 0.3s ease' }} onClick={() => navigate(`/news/${item.id}`)}>
              <img src={item.image_url} style={{ width: '100%', height: 160, objectFit: 'cover' }} referrerPolicy="no-referrer" alt="" />
              <div style={{ padding: '1rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>{formatDate(item.date, currentLang)}</span>
                <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '0.5rem', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', color: 'var(--text-color)' }}>
                  {item[`title_${currentLang}`]}
                </h4>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
