import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../AppContext';
import api from '../services/api';

export default function Gallery() {
  const { t } = useApp();
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState(null);

  const fetchGallery = useCallback(async () => {
    try {
      const res = await api.get('/gallery');
      setGallery(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load gallery:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') setLightbox(null); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <div style={{ minHeight: '80vh', backgroundColor: 'var(--bg-color)', paddingTop: '2rem' }}>
      <div className="container">
        <div className="category-ribbon-premium" style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-title)', fontSize: '2rem', color: 'var(--primary)', margin: 0 }}>
            {t.nav_gallery}
          </h1>
        </div>

        {loading ? (
          <div className="loading-placeholder">Loading gallery...</div>
        ) : gallery.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
            <i className="fas fa-images" style={{ fontSize: '3rem', marginBottom: '1rem', display: 'block' }}></i>
            No gallery items yet.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
            {gallery.map(item => (
              <div
                key={item.id}
                onClick={() => setLightbox(item)}
                style={{ cursor: 'pointer', borderRadius: 8, overflow: 'hidden', boxShadow: 'var(--shadow-sm)', position: 'relative', aspectRatio: '4/3' }}
              >
                <img
                  src={item.image_url}
                  alt={item.caption_ta || item.caption_en || 'Gallery Image'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
                />
                {(item.caption_ta || item.caption_en) && (
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.8))', color: '#fff', padding: '1rem 0.75rem 0.5rem', fontSize: '0.8rem', fontWeight: 600 }}>
                    {item.caption_ta || item.caption_en}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
        >
          <img src={lightbox.image_url} alt={lightbox.caption_ta || lightbox.caption_en || ''} style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 8 }} />
          <button onClick={() => setLightbox(null)} style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', color: '#fff', fontSize: '2rem', cursor: 'pointer' }}>
            &times;
          </button>
        </div>
      )}
    </div>
  );
}
