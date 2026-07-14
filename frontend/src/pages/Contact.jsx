import React from 'react';
import { useApp } from '../AppContext';

const contactDetails = [
  { icon: 'fa-user-tie', label: 'Editor / Representative', valueKey: 'mla_name_en', static: null },
  { icon: 'fa-map-marker-alt', label: 'Address', valueKey: 'office_address_en', static: null },
  { icon: 'fa-phone-alt', label: 'Phone', valueKey: 'phone', static: null, href: 'tel:' },
  { icon: 'fa-envelope', label: 'Email', valueKey: 'email', static: null, href: 'mailto:' },
  { icon: 'fa-globe', label: 'Website', valueKey: null, static: 'www.tvk-tiruchengodu.org.in' },
  { icon: 'fa-compass', label: 'Coordinates (Lat, Long)', valueKey: null, static: '11.3791, 77.8967' },
];

export default function Contact() {
  const { siteConfig } = useApp();

  return (
    <div style={{ minHeight: '80vh', backgroundColor: 'var(--bg-card)', padding: '4rem 0', borderTop: '1px solid var(--border-color)' }}>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem', alignItems: 'start' }}>
        {/* Contact Info */}
        <div className="contact-info-block">
          <h1 style={{ fontSize: '2rem', color: 'var(--primary)', fontWeight: 800, marginBottom: '0.5rem' }}>Contact Office</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
            Feel free to reach out to us at our constituency office or via any of our online channels.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {contactDetails.map(({ icon, label, valueKey, static: staticVal, href }) => {
              const value = valueKey ? siteConfig[valueKey] : staticVal;
              return (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ backgroundColor: 'rgba(122,12,26,0.1)', color: 'var(--primary)', width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <i className={`fas ${icon}`}></i>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>{label}</div>
                    <div style={{ fontWeight: 700, color: 'var(--text-color)' }}>
                      {href ? <a href={`${href}${value}`} style={{ color: 'inherit' }}>{value}</a> : value}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Google Maps */}
        <div className="contact-map-block" style={{ height: 400, backgroundColor: '#f1f5f9', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-md)' }}>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3908.4!2d77.8967!3d11.3791!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTHCsDIyJzQ0LjgiTiA3N8KwNTMnNDguMSJF!5e0!3m2!1sen!2sin!4v1234567890"
            style={{ border: 0, width: '100%', height: '100%', minHeight: 400 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Office Location"
          ></iframe>
        </div>
      </div>
    </div>
  );
}
