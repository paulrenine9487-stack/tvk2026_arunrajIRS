import React, { useState } from 'react';
import { useApp } from '../AppContext';
import api from '../services/api';

const WARDS_EN = [
  'Ward 12 (Tiruchengodu Town)',
  'Ward 14 (Kailasampalayam)',
  'Ward 18 (Mallasamudram)',
  'Ward 20 (Elachipalayam)',
  'Ward 22 (Kokkarayanpettai)',
];

const WARDS_TA = [
  'வார்டு 12 (திருச்செங்கோடு நகரம்)',
  'வார்டு 14 (கைலாசம்பாளையம்)',
  'வார்டு 18 (மல்லசமுத்திரம்)',
  'வார்டு 20 (எலச்சிபாளையம்)',
  'வார்டு 22 (கொக்கராயன்பேட்டை)',
];

const PROBLEM_TYPES_EN = [
  'Drinking Water',
  'Roads & Traffic',
  'Sewage & Drainage',
  'Street Lighting',
  'Garbage Clearance',
  'Others',
];

const PROBLEM_TYPES_TA = [
  'குடிநீர் தட்டுப்பாடு',
  'சாலை & போக்குவரத்து',
  'கழிவுநீர் & வடிகால்',
  'தெரு விளக்கு',
  'குப்பை அகற்றுதல்',
  'மற்றவை',
];

const initialState = { name: '', phone: '', email: '', ward: '', type: '', description: '' };

export default function Grievance() {
  const { t, currentLang } = useApp();
  
  const WARDS = currentLang === 'en' ? WARDS_EN : WARDS_TA;
  const PROBLEM_TYPES = currentLang === 'en' ? PROBLEM_TYPES_EN : PROBLEM_TYPES_TA;
  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await api.post('/grievance', {
        name: form.name,
        phone: form.phone,
        email: form.email,
        ward: form.ward,
        type: form.type,
        description: form.description,
      });
      if (res.data.success) {
        setResult(res.data.trackingId);
        setForm(initialState);
      } else {
        setError('Submission failed. Please try again.');
      }
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to submit grievance. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-card)', padding: '4rem 0', minHeight: '80vh' }}>
      <div className="container grievance-layout">
        {/* Intro */}
        <div className="grievance-intro">
          <h1 style={{ fontFamily: 'var(--font-title)', fontSize: '2rem', color: 'var(--primary)', marginBottom: '0.75rem' }}>
            {t.grievance_title}
          </h1>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
            {t.grievance_subtitle}
          </p>

          <div className="grievance-benefits">
            {[t.griev_step_1, t.griev_step_2, t.griev_step_3].map((step, i) => (
              <div className="benefit-item" key={i}>
                <span className="benefit-bullet">{i + 1}</span>
                <span className="benefit-text">{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div className="grievance-form-card" style={{ background: '#fff', borderRadius: 8, padding: '2.5rem', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
          {/* TVK Header and Logo */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '0.5rem' }}>
            <img src="/images/tvklogo.png" alt="TVK Logo" style={{ width: 45, height: 45, objectFit: 'contain' }} />
            <h2 style={{ fontFamily: 'var(--font-title)', color: '#6a0dad', fontSize: '1.5rem', margin: 0, fontWeight: 'bold' }}>
              <span style={{ color: '#000' }}>TVK</span> <span style={{ color: '#8b0000' }}>TIRUCHENGODU</span>
            </h2>
          </div>
          <p style={{ color: '#6b7280', fontSize: '0.9rem', textAlign: 'center', marginBottom: '2rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '1px' }}>
            Official Grievance Registration
          </p>

          {result ? (
            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
              <i className="fas fa-check-circle" style={{ fontSize: '3rem', color: '#27ae60', marginBottom: '1rem', display: 'block' }}></i>
              <h3 style={{ color: '#27ae60', marginBottom: '0.5rem' }}>Grievance Submitted Successfully!</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Your Tracking ID:</p>
              <div style={{ background: 'rgba(122,12,26,0.05)', border: '2px dashed var(--primary)', borderRadius: 8, padding: '1rem', fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: 2 }}>
                {result}
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '1rem' }}>Please save this ID to track your grievance status.</p>
              <button className="btn-submit" style={{ marginTop: '1.5rem' }} onClick={() => setResult(null)}>
                Submit Another
              </button>
            </div>
          ) : (
            <form id="grievance-form" onSubmit={handleSubmit}>
              {error && (
                <div className="custom-alert" style={{ display: 'block', marginBottom: '1rem', background: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626', padding: '0.75rem 1rem', borderRadius: 6, fontSize: '0.85rem' }}>
                  <i className="fas fa-exclamation-circle"></i> {error}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">{t.form_name}</label>
                <input type="text" name="name" className="form-input" required placeholder={currentLang === 'en' ? "Enter Full Name" : "பெயரை உள்ளிடவும்"} value={form.name} onChange={handleChange} />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">{t.form_phone}</label>
                  <input type="tel" name="phone" className="form-input" required placeholder={currentLang === 'en' ? "Mobile Number" : "மொபைல் எண்"} value={form.phone} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">{t.form_email}</label>
                  <input type="email" name="email" className="form-input" required placeholder={currentLang === 'en' ? "Email Address" : "மின்னஞ்சல் முகவரி"} value={form.email} onChange={handleChange} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">{t.form_ward}</label>
                  <select name="ward" className="form-input" required value={form.ward} onChange={handleChange}>
                    <option value="" disabled>{currentLang === 'en' ? "Select Ward" : "வார்டை தேர்வு செய்க"}</option>
                    {WARDS_EN.map((w_en, idx) => (
                      <option key={w_en} value={w_en}>
                        {currentLang === 'en' ? w_en : WARDS_TA[idx]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{t.form_type}</label>
                  <select name="type" className="form-input" required value={form.type} onChange={handleChange}>
                    <option value="" disabled>{currentLang === 'en' ? "Select Category" : "வகை"}</option>
                    {PROBLEM_TYPES_EN.map((p_en, idx) => (
                      <option key={p_en} value={p_en}>
                        {currentLang === 'en' ? p_en : PROBLEM_TYPES_TA[idx]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{t.form_desc}</label>
                <textarea name="description" className="form-input" rows={4} required placeholder={currentLang === 'en' ? "Describe your issue in detail..." : "குறைகளை விரிவாக விவரிக்கவும்..."} value={form.description} onChange={handleChange}></textarea>
              </div>

              <button type="submit" className="btn-submit" id="grievance-submit-btn" disabled={loading}>
                {loading ? <><i className="fas fa-spinner fa-spin"></i> Submitting...</> : <><i className="fas fa-paper-plane"></i> {t.form_submit}</>}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
