import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../AppContext';
import api from '../services/api';

export default function Videos() {
  const { t } = useApp();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);

  const getYouTubeId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/);
    return match ? match[1] : url;
  };

  const fetchVideos = useCallback(async () => {
    try {
      const res = await api.get('/videos');
      const data = Array.isArray(res.data) ? res.data : [];
      setVideos(data);
      if (data.length > 0) setActive(data[0]);
    } catch (err) {
      console.error('Failed to load videos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const activeId = active ? getYouTubeId(active.youtube_id || active.video_url) : 's4a47eu-SIE';

  return (
    <div style={{ minHeight: '80vh', backgroundColor: '#0d0103', color: '#fff', paddingTop: '2rem', paddingBottom: '2rem' }}>
      <div className="container">
        <div className="category-ribbon" style={{ backgroundColor: '#1a0307', borderLeftColor: 'var(--secondary)', marginBottom: '2rem' }}>
          <h1 style={{ color: '#fff', fontFamily: 'var(--font-title)', fontSize: '1.75rem', margin: 0 }}>
            தவெக காணொளிகள் & பேட்டிகள்
          </h1>
          <span className="ribbon-decor" style={{ color: 'var(--secondary)' }}>Video Streaming Center</span>
        </div>

        {loading ? (
          <div className="loading-placeholder" style={{ color: '#fff' }}>Loading videos...</div>
        ) : (
          <div className="video-center-layout">
            {/* Main Player */}
            <div className="main-video-showcase">
              <div className="iframe-container" id="video-container-wrapper">
                <iframe
                  id="video-player-frame"
                  src={`https://www.youtube.com/embed/${activeId}`}
                  allowFullScreen
                  title={active?.title || 'TVK Video'}
                  style={{ border: 'none' }}
                ></iframe>
              </div>
              <h4 id="video-playing-title" style={{ marginTop: '1rem', color: '#fff', fontFamily: 'var(--font-title)', fontSize: '1.25rem' }}>
                {active?.title || 'Dr. K. G. Arunraj | Latest Interview'}
              </h4>
            </div>

            {/* Playlist Sidebar */}
            <div className="video-playlist-sidebar">
              <div className="playlist-header">
                <h4><i className="fas fa-list-ul"></i> More Videos</h4>
              </div>
              <div className="playlist-items" id="video-list-sidebar">
                {videos.length === 0 ? (
                  <div style={{ color: '#aaa', padding: '1rem', fontSize: '0.85rem' }}>No videos available.</div>
                ) : (
                  videos.map(video => {
                    const vid = getYouTubeId(video.youtube_id || video.video_url);
                    const isActive = active?._id === video._id;
                    return (
                      <div
                        key={video._id}
                        className={`video-item-row${isActive ? ' active' : ''}`}
                        onClick={() => setActive(video)}
                        style={{ display: 'flex', gap: '0.75rem', padding: '0.75rem', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.08)', backgroundColor: isActive ? 'rgba(244,196,48,0.1)' : 'transparent', borderLeft: isActive ? '3px solid var(--secondary)' : '3px solid transparent', transition: 'all 0.2s' }}
                      >
                        <img
                          src={`https://img.youtube.com/vi/${vid}/mqdefault.jpg`}
                          alt={video.title}
                          style={{ width: 90, height: 60, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }}
                        />
                        <div>
                          <p style={{ fontSize: '0.78rem', color: isActive ? 'var(--secondary)' : '#fff', fontWeight: 600, lineHeight: 1.4, margin: 0 }}>
                            {video.title?.substring(0, 60)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
