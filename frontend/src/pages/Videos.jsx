import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../AppContext';
import api from '../services/api';

// Backend base URL to resolve /uploads/ paths
const BACKEND_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace('/api', '')
  : 'http://localhost:8000';

// Prepend backend URL to relative upload paths
const resolveUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return BACKEND_URL + url;
  return url;
};

// Detect if a URL is a locally uploaded file
const isUploadedFile = (url) => {
  if (!url) return false;
  return url.startsWith('/uploads/') || url.includes('/uploads/');
};

// Extract YouTube video ID from any YouTube URL format
const getYouTubeId = (url) => {
  if (!url) return null;
  // Handle already-embedded URLs like https://www.youtube.com/embed/VIDEO_ID
  const embedMatch = url.match(/youtube\.com\/embed\/([^?&/]+)/);
  if (embedMatch) return embedMatch[1];
  // Handle standard watch & short URLs
  const match = url.match(/(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/);
  return match ? match[1] : null;
};

// Get embed src for player
const getEmbedSrc = (video) => {
  if (!video?.video_url) return 'https://www.youtube.com/embed/s4a47eu-SIE';
  if (isUploadedFile(video.video_url)) return null; // Use <video> tag instead
  const ytId = getYouTubeId(video.video_url);
  if (ytId) return `https://www.youtube.com/embed/${ytId}?autoplay=1`;
  return video.video_url; // fallback
};

// Get thumbnail image for sidebar
const getThumbnail = (video) => {
  if (video.thumbnail_url) return resolveUrl(video.thumbnail_url);
  if (isUploadedFile(video.video_url)) return '/images/tvklogo.png';
  const ytId = getYouTubeId(video.video_url);
  if (ytId) return `https://img.youtube.com/vi/${ytId}/mqdefault.jpg`;
  return '/images/tvklogo.png';
};

export default function Videos() {
  const { t } = useApp();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [error, setError] = useState(null);

  const fetchVideos = useCallback(async () => {
    try {
      setError(null);
      const res = await api.get('/videos');
      const data = Array.isArray(res.data) ? res.data : [];
      setVideos(data);
      if (data.length > 0) setActive(data[0]);
    } catch (err) {
      setError('Failed to load videos. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const embedSrc = active ? getEmbedSrc(active) : 'https://www.youtube.com/embed/s4a47eu-SIE';

  return (
    <div style={{ minHeight: '80vh', backgroundColor: '#0d0103', color: '#fff', paddingTop: '2rem', paddingBottom: '2rem' }}>
      <div className="container">
        <div className="category-ribbon" style={{ backgroundColor: '#1a0307', borderLeftColor: 'var(--secondary)', marginBottom: '2rem' }}>
          <h1 style={{ color: '#fff', fontFamily: 'var(--font-title)', fontSize: '1.75rem', margin: 0 }}>
            தவெக காணொளிகள் &amp; பேட்டிகள்
          </h1>
          <span className="ribbon-decor" style={{ color: 'var(--secondary)' }}>Video Streaming Center</span>
        </div>

        {loading ? (
          <div className="loading-placeholder" style={{ color: '#fff', textAlign: 'center', padding: '4rem 0' }}>
            <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', marginBottom: '1rem' }}></i>
            <p>Loading videos...</p>
          </div>
        ) : error ? (
          <div style={{ color: '#fca5a5', textAlign: 'center', padding: '4rem 0' }}>
            <i className="fas fa-exclamation-circle" style={{ fontSize: '2rem', marginBottom: '1rem' }}></i>
            <p>{error}</p>
            <button onClick={fetchVideos} style={{ marginTop: '1rem', padding: '0.5rem 1.5rem', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Retry</button>
          </div>
        ) : videos.length === 0 ? (
          <div style={{ color: '#aaa', textAlign: 'center', padding: '4rem 0' }}>
            <i className="fas fa-video-slash" style={{ fontSize: '2rem', marginBottom: '1rem' }}></i>
            <p>No videos available yet.</p>
          </div>
        ) : (
          <div className="video-center-layout">
            {/* Main Player */}
            <div className="main-video-showcase">
              <div className="iframe-container" id="video-container-wrapper">
                {active && isUploadedFile(active.video_url) ? (
                  <video
                    key={active.id}
                    src={resolveUrl(active.video_url)}
                    controls
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#000' }}
                  >
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <iframe
                    key={active?.id}
                    id="video-player-frame"
                    src={embedSrc}
                    allowFullScreen
                    allow="autoplay; encrypted-media"
                    title={active?.title_ta || active?.title_en || 'TVK Video'}
                    style={{ border: 'none', width: '100%', height: '100%' }}
                  ></iframe>
                )}
              </div>
              <h4 id="video-playing-title" style={{ marginTop: '1rem', color: '#fff', fontFamily: 'var(--font-title)', fontSize: '1.25rem' }}>
                {active?.title_ta || active?.title_en || 'Dr. K. G. Arunraj | Latest Interview'}
              </h4>
            </div>

            {/* Playlist Sidebar */}
            <div className="video-playlist-sidebar">
              <div className="playlist-header">
                <h4><i className="fas fa-list-ul"></i> More Videos</h4>
              </div>
              <div className="playlist-items" id="video-list-sidebar">
                {videos.map(video => {
                  const isActive = active?.id === video.id;
                  return (
                    <div
                      key={video.id}
                      className={`video-item-row${isActive ? ' active' : ''}`}
                      onClick={() => setActive(video)}
                      style={{
                        display: 'flex', gap: '0.75rem', padding: '0.75rem', cursor: 'pointer',
                        borderBottom: '1px solid rgba(255,255,255,0.08)',
                        backgroundColor: isActive ? 'rgba(244,196,48,0.1)' : 'transparent',
                        borderLeft: isActive ? '3px solid var(--secondary)' : '3px solid transparent',
                        transition: 'all 0.2s'
                      }}
                    >
                      <img
                        className="video-item-thumb"
                        src={getThumbnail(video)}
                        alt={video.title_en || 'Video'}
                        referrerPolicy="no-referrer"
                        onError={(e) => { e.target.src = '/images/tvklogo.png'; }}
                        style={{ width: 90, height: 60, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }}
                      />
                      <div>
                        <p style={{ fontSize: '0.78rem', color: isActive ? 'var(--secondary)' : '#fff', fontWeight: 600, lineHeight: 1.4, margin: 0 }}>
                          {(video.title_ta || video.title_en)?.substring(0, 60)}
                        </p>
                        <p style={{ fontSize: '0.7rem', color: '#888', margin: '0.25rem 0 0 0' }}>
                          {video.date ? new Date(video.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : ''}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
