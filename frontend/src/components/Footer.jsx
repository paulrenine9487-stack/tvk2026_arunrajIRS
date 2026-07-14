import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../AppContext';

export default function Footer() {
  const { currentLang, siteConfig, t } = useApp();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 4000);
  };

  return (
    <footer className="main-footer">
      <div className="container footer-grid">
        {/* About column */}
        <div className="footer-col">
          <div className="footer-about-logo">
            <img className="tvk-logo" src="/images/tvklogo.png" alt="TVK Logo" style={{ width: 45, height: 45 }} />
            <h3>தமிழக வெற்றி கழகம்</h3>
          </div>
          <p className="footer-about-text" id="footer-desc">
            {t.footer_about_desc}
          </p>
        </div>

        {/* Links column */}
        <div className="footer-col">
          <h4>{t.footer_links_title}</h4>
          <ul className="footer-links">
            <li><Link to="/"><i className="fas fa-chevron-right" style={{ fontSize: '0.65rem' }}></i> {t.nav_home}</Link></li>
            <li><Link to="/news"><i className="fas fa-chevron-right" style={{ fontSize: '0.65rem' }}></i> {t.nav_news}</Link></li>
            <li><Link to="/gallery"><i className="fas fa-chevron-right" style={{ fontSize: '0.65rem' }}></i> {t.nav_gallery}</Link></li>
            <li><Link to="/videos"><i className="fas fa-chevron-right" style={{ fontSize: '0.65rem' }}></i> {t.nav_videos}</Link></li>
            <li><Link to="/grievance"><i className="fas fa-chevron-right" style={{ fontSize: '0.65rem' }}></i> {t.nav_grievance}</Link></li>
          </ul>
        </div>

        {/* Address column */}
        <div className="footer-col">
          <h4>{t.footer_contact_title}</h4>
          <div className="footer-contact-item">
            <div className="footer-contact-icon"><i className="fas fa-map-marker-alt"></i></div>
            <div className="footer-contact-text" id="footer-address">{siteConfig.office_address_en}</div>
          </div>
          <div className="footer-contact-item">
            <div className="footer-contact-icon"><i className="fas fa-phone-alt"></i></div>
            <div className="footer-contact-text">
              <a href={`tel:${siteConfig.phone}`}>{siteConfig.phone}</a>
            </div>
          </div>
          <div className="footer-contact-item">
            <div className="footer-contact-icon"><i className="fas fa-envelope"></i></div>
            <div className="footer-contact-text">
              <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
            </div>
          </div>
        </div>

        {/* Newsletter column */}
        <div className="footer-col">
          <h4>{t.footer_newsletter_title}</h4>
          <div className="newsletter-box">
            <p>{t.footer_newsletter_desc}</p>
            <form className="newsletter-form" id="newsletter-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                className="newsletter-input"
                id="newsletter-input"
                required
                placeholder={currentLang === 'en' ? 'Your email...' : 'மின்னஞ்சல் முகவரி'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" className="newsletter-btn" id="newsletter-btn">{t.footer_newsletter_btn}</button>
            </form>
            {subscribed && (
              <span style={{ display: 'block', marginTop: '0.5rem', color: '#27ae60', fontSize: '0.8rem', fontWeight: 600 }}>
                <i className="fas fa-check-circle"></i> {t.footer_newsletter_success}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="container footer-bottom">
        <div id="footer-copyright">© 2026 {t.footer_copyright}</div>
        <div className="footer-bottom-links">
          <Link to="/grievance">Grievance Helpline</Link>
          <Link to="/webmastertvk">Admin Login</Link>
        </div>
      </div>
    </footer>
  );
}
