import React, { useContext, useState } from 'react';
import { AppContext } from '../AppContext';

export default function Footer() {
  const { currentLang, siteConfig, t } = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    // Mock subscription since backend is decoupled/clean JSON
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 4000);
  };

  const handleNavClick = (hash, e) => {
    e.preventDefault();
    if (window.location.pathname !== '/') {
      window.location.href = `/${hash}`;
      return;
    }
    const element = document.getElementById(hash.replace('#', ''));
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="main-footer">
      <div className="container footer-grid">
        
        {/* About column */}
        <div className="footer-col footer-about">
          <h4>{siteConfig[`mla_name_${currentLang}`]}</h4>
          <p className="footer-subtitle">{siteConfig[`mla_title_${currentLang}`]}</p>
          <p className="footer-desc" id="footer-desc">
            {t.footer_about_desc}
          </p>
        </div>

        {/* Links column */}
        <div className="footer-col footer-links">
          <h4>{t.footer_links_title}</h4>
          <ul>
            <li><a href="#home" onClick={(e) => handleNavClick('#home', e)}>{t.nav_home}</a></li>
            <li><a href="#about" onClick={(e) => handleNavClick('#about', e)}>{t.nav_about}</a></li>
            <li><a href="#news" onClick={(e) => handleNavClick('#news', e)}>{t.nav_news}</a></li>
            <li><a href="#projects" onClick={(e) => handleNavClick('#projects', e)}>{t.nav_projects}</a></li>
            <li><a href="#gallery" onClick={(e) => handleNavClick('#gallery', e)}>{t.nav_gallery}</a></li>
          </ul>
        </div>

        {/* Address column */}
        <div className="footer-col footer-contact">
          <h4>{t.footer_contact_title}</h4>
          <p className="footer-address" id="footer-address">
            {siteConfig[`office_address_${currentLang}`]}
          </p>
          <div className="contact-details">
            <p>
              <i className="fas fa-phone-alt"></i> 
              <a href={`tel:${siteConfig.phone}`} style={{ color: 'inherit' }}> {siteConfig.phone}</a>
            </p>
            {siteConfig.contact_phone_two && (
              <p>
                <i className="fas fa-phone-alt"></i>
                <a href={`tel:${siteConfig.contact_phone_two}`} style={{ color: 'inherit' }}> {siteConfig.contact_phone_two}</a>
              </p>
            )}
            <p>
              <i className="fas fa-envelope"></i> 
              <a href={`mailto:${siteConfig.email}`} style={{ color: 'inherit' }}> {siteConfig.email}</a>
            </p>
          </div>
        </div>

        {/* Newsletter column */}
        <div className="footer-col footer-newsletter">
          <h4>{t.footer_newsletter_title}</h4>
          <p>{t.footer_newsletter_desc}</p>
          <form id="newsletter-form" onSubmit={handleSubscribe}>
            <div className="newsletter-wrap" style={{ position: 'relative' }}>
              <input 
                type="email" 
                id="newsletter-input" 
                required 
                placeholder={currentLang === 'en' ? 'Your email...' : 'உங்கள் மின்னஞ்சல்...'} 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" id="newsletter-btn">{t.footer_newsletter_btn}</button>
            </div>
            {subscribed && (
              <span id="newsletter-alert" style={{ display: 'block', marginTop: '0.5rem', color: '#27ae60', fontSize: '0.8rem', fontWeight: 600 }}>
                <i className="fas fa-check-circle"></i> {t.footer_newsletter_success}
              </span>
            )}
          </form>
        </div>

      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-flex">
          <span id="footer-copyright">
            © 2026 {t.footer_copyright}
          </span>
          <div className="footer-bottom-links">
            <a href="/login">Admin Login</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
