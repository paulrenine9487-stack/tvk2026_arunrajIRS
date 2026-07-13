import React, { useContext, useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AppContext, uiTranslations } from '../AppContext';

export default function NewsDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { allNews, currentLang, getCategoryTamil, formatDateString } = useContext(AppContext);
  const [article, setArticle] = useState(null);

  useEffect(() => {
    const found = allNews.find(n => n.id === id);
    if (found) {
      setArticle(found);
      window.scrollTo(0, 0);
    }
  }, [id, allNews]);

  if (!article) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <h3>செய்தி கிடைக்கவில்லை / News article not found.</h3>
        <p style={{ marginTop: '1rem' }}><Link to="/" style={{ color: 'var(--primary)', fontWeight: 600 }}>Back to Home</Link></p>
      </div>
    );
  }

  // Related news: same category, excluding active article
  const relatedNews = allNews
    .filter(n => n.category === article.category && n.id !== article.id)
    .slice(0, 3);

  // Sidebar latest: other articles
  const sidebarLatest = allNews
    .filter(n => n.id !== article.id)
    .slice(0, 4);

  // Category mapping
  const categoryStr = currentLang === 'en' ? article.category : getCategoryTamil(article.category);

  return (
    <main className="news-detail-page section-padding" style={{ backgroundColor: 'var(--bg-body)', paddingTop: '2rem' }}>
      <div className="container news-detail-container" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* Left Column: Article Content */}
        <article className="news-article-content" style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '8px', boxShadow: 'var(--shadow-sm)' }}>
          {/* Breadcrumbs */}
          <div className="breadcrumbs" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            <Link to="/" style={{ color: 'var(--primary)', decoration: 'none' }}>Home</Link> /{' '}
            <span id="breadcrumb-category">{categoryStr}</span> /{' '}
            <span id="breadcrumb-title" style={{ fontWeight: 600 }}>{article[`title_${currentLang}`]}</span>
          </div>

          <span 
            id="detail-category-tag" 
            style={{ 
              background: 'rgba(122, 12, 26, 0.1)', 
              color: 'var(--primary)', 
              padding: '0.3rem 0.8rem', 
              borderRadius: '20px', 
              fontSize: '0.85rem', 
              border: '1px solid var(--primary)',
              display: 'inline-block',
              marginBottom: '1rem',
              fontWeight: 700
            }}
          >
            {categoryStr}
          </span>

          <h2 id="detail-title" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-dark)', marginBottom: '1rem', lineHeight: 1.3 }}>
            {article[`title_${currentLang}`]}
          </h2>

          <div id="detail-date" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            <i className="far fa-calendar-alt"></i> {formatDateString(article.date)}
          </div>

          <div className="detail-img-wrap" style={{ width: '100%', height: 'auto', maxHeight: '450px', overflow: 'hidden', borderRadius: '8px', marginBottom: '2rem' }}>
            <img 
              id="detail-img" 
              src={article.image_url || '/images/welcome.jpg'} 
              alt="Article content" 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              referrerPolicy="no-referrer"
            />
          </div>

          <div 
            id="detail-content" 
            className="article-body-text" 
            style={{ fontSize: '1.05rem', color: 'var(--text-color)', lineHeight: 1.8 }}
            dangerouslySetInnerHTML={{ __html: (article[`content_${currentLang}`] || '').replace(/\n/g, '<br/><br/>') }}
          ></div>
        </article>

        {/* Right Column: Sidebar Latest News Widget */}
        <aside className="news-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="sidebar-widget" style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '8px', boxShadow: 'var(--shadow-sm)' }}>
            <div className="widget-header" style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              <h4 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                {currentLang === 'en' ? 'Latest News' : 'சமீபத்திய செய்திகள்'}
              </h4>
            </div>
            
            <div id="sidebar-latest-news" style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              {sidebarLatest.map(item => (
                <div 
                  key={item.id} 
                  style={{ display: 'flex', gap: '1rem', cursor: 'pointer', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.8rem' }}
                  onClick={() => navigate(`/news/${item.id}`)}
                >
                  <img 
                    src={item.image_url || '/images/welcome.jpg'} 
                    alt="Thumbnail" 
                    style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '4px' }} 
                    referrerPolicy="no-referrer"
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
                      {currentLang === 'en' ? item.category : getCategoryTamil(item.category)}
                    </span>
                    <h5 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item[`title_${currentLang}`]}
                    </h5>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatDateString(item.date)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

      </div>

      {/* Related News Row */}
      {relatedNews.length > 0 && (
        <div className="container" style={{ marginTop: '3rem' }}>
          <div className="category-ribbon" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.5rem' }}>
              {currentLang === 'en' ? 'Related News' : 'தொடர்புடைய செய்திகள்'}
            </h3>
          </div>
          
          <div id="related-news-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {relatedNews.map(item => (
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
        </div>
      )}
    </main>
  );
}
