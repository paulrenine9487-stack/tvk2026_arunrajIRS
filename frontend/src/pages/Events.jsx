import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../AppContext';
import api from '../services/api';

export default function Events() {
  const { t } = useApp();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    try {
      // Events come from news with category 'Official Events'
      const res = await api.get('/news');
      const data = Array.isArray(res.data) ? res.data : [];
      setEvents(data.filter(item => item.category === 'Official Events'));
    } catch (err) {
      console.error('Failed to load events:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div style={{ minHeight: '80vh', backgroundColor: 'var(--bg-color)', paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div className="container">
        <div className="category-ribbon-premium" style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-title)', fontSize: '2rem', color: 'var(--primary)', margin: 0 }}>
            {t.nav_events}
          </h1>
          <div className="ribbon-actions">
            <span className="ribbon-decor-tag">Official & Community Events</span>
          </div>
        </div>

        {loading ? (
          <div className="loading-placeholder">Loading events...</div>
        ) : events.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
            <i className="fas fa-calendar-alt" style={{ fontSize: '3rem', marginBottom: '1rem', display: 'block' }}></i>
            No events found.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {events.map(item => (
              <div key={item.id} style={{ display: 'flex', gap: '1.5rem', background: 'var(--bg-card)', borderRadius: 8, overflow: 'hidden', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)' }}>
                {item.image_url && (
                  <img src={item.image_url} alt={item.title_ta || item.title_en} style={{ width: 220, objectFit: 'cover', flexShrink: 0 }} />
                )}
                <div style={{ padding: '1.25rem', flex: 1 }}>
                  <span className="badge badge-primary" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>{item.category}</span>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-color)' }}>{item.title_ta || item.title_en}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{(item.content_ta || item.content_en)?.substring(0, 200)}...</p>
                  <div style={{ marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <i className="far fa-calendar-alt"></i> {fmt(item.date || item.created_at)}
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
