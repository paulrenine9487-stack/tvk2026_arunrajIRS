import React, { createContext, useState, useContext, useEffect } from 'react';

export const AppContext = createContext();

const translations = {
  en: {
    nav_home: 'Home',
    nav_about: 'About Us',
    nav_news: 'News',
    nav_gallery: 'Gallery',
    nav_videos: 'Videos',
    nav_voices: 'Voices',
    nav_events: 'Events',
    nav_contact: 'Contact',
    nav_grievance: 'Grievance',
    nav_projects: 'Projects',
    footer_links_title: 'Quick Links',
    footer_contact_title: 'Office Address',
    footer_newsletter_title: 'Stay Connected',
    footer_newsletter_desc: 'Get weekly updates on constituency development.',
    footer_newsletter_btn: 'Subscribe',
    footer_newsletter_success: 'Subscribed successfully!',
    footer_copyright: 'All rights reserved. Tamilaga Vettri Kazhagam, Tiruchengodu.',
    footer_about_desc: 'Official public portal of Dr. K. G. Arunraj, MLA Tiruchengodu and Minister of Commercial Taxes & Registration.',
    breaking_news: 'Breaking News',
    search_placeholder: 'Search news...',
    grievance_title: 'MLA Reaching People',
    grievance_subtitle: 'Citizens of Tiruchengodu ward can send their grievances directly to the Minister.',
    griev_step_1: 'Register petition online easily',
    griev_step_2: 'Get immediate petition tracking number',
    griev_step_3: 'Direct inspection by ward engineers',
    form_name: 'Name',
    form_phone: 'Phone',
    form_email: 'Email',
    form_ward: 'Ward Number',
    form_type: 'Problem Type',
    form_desc: 'Detailed Description',
    form_submit: 'Submit Petition',
  },
  ta: {
    nav_home: 'முகப்பு',
    nav_about: 'அமைச்சர் பற்றி',
    nav_news: 'செய்திகள்',
    nav_gallery: 'படத்தொகுப்பு',
    nav_videos: 'காணொளிகள்',
    nav_voices: 'மக்கள் குரல்',
    nav_events: 'நிகழ்வுகள்',
    nav_contact: 'தொடர்புக்கு',
    nav_grievance: 'குறைகேட்பு',
    nav_projects: 'திட்டங்கள்',
    footer_links_title: 'இணைப்புகள்',
    footer_contact_title: 'அலுவலக முகவரி',
    footer_newsletter_title: 'இணைந்திருங்கள்',
    footer_newsletter_desc: 'திருச்செங்கோடு தொகுதி வளர்ச்சிப் பணிகள் குறித்த வாராந்திர விபரங்களை மின்னஞ்சலில் பெறுக.',
    footer_newsletter_btn: 'பதிவு செய்',
    footer_newsletter_success: 'வெற்றிகரமாக பதிவு செய்யப்பட்டது!',
    footer_copyright: 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை. தமிழக வெற்றி கழகம் திருச்செங்கோடு தொகுதி.',
    footer_about_desc: 'திருச்செங்கோடு தொகுதி சட்டமன்ற உறுப்பினரும் மாண்புமிகு வணிகவரி மற்றும் பதிவுத் துறை அமைச்சருமான டாக்டர் கே. ஜி. அருண்ராஜ் அவர்களின் அதிகாரப்பூர்வ மக்கள் தொடர்பு இணையதளம்.',
    breaking_news: 'முக்கிய செய்திகள்',
    search_placeholder: 'செய்திகளை தேடுக...',
    grievance_title: 'மக்களை தேடி சட்டமன்ற உறுப்பினர்',
    grievance_subtitle: 'திருச்செங்கோடு வார்டு மக்கள் தங்கள் குறைகளை நேரடியாக அமைச்சரின் மேசைக்கு அனுப்பி வைக்கலாம்.',
    griev_step_1: 'மனுவினை ஆன்லைனில் எளிதாகப் பதிவு செய்தல்',
    griev_step_2: 'உடனடி மனு கண்காணிப்பு எண் பெறுதல்',
    griev_step_3: 'வார்டு பொறியாளர்களின் நேரடி ஆய்வு',
    form_name: 'பெயர்',
    form_phone: 'தொடர்பு எண்',
    form_email: 'மின்னஞ்சல்',
    form_ward: 'வார்டு எண்',
    form_type: 'பிரச்சனையின் வகை',
    form_desc: 'மனுவின் விரிவான விபரம்',
    form_submit: 'மனுவைச் சமர்ப்பி',
  }
};

const siteConfig = {
  mla_name_en: 'Dr. K. G. Arunraj',
  mla_name_ta: 'டாக்டர் கே. ஜி. அருண்ராஜ்',
  mla_title_en: 'Minister & MLA, Tiruchengodu',
  mla_title_ta: 'வணிகவரி மற்றும் பதிவுத் துறை அமைச்சர் & திருச்செங்கோடு சட்டமன்ற உறுப்பினர்',
  office_address_en: 'No. 46, South Car Street, Tiruchengodu, Namakkal - 637211',
  office_address_ta: 'எண். 46, தெற்கு கார் தெரு, திருச்செங்கோடு, நாமக்கல் - 637211',
  phone: '+91 4288 252 444',
  contact_phone_two: '',
  email: 'tiruchengodu.mla@tvk.org.in',
};

export const AppProvider = ({ children }) => {
  const [currentLang, setCurrentLang] = useState('ta');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('tvk_theme') === 'dark';
  });
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('tvk_admin_token');
    const username = localStorage.getItem('tvk_admin_user');
    return token ? { token, username } : null;
  });

  // Apply dark-theme class to body and persist
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('tvk_theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('tvk_theme', 'light');
    }
  }, [isDarkMode]);

  // Apply custom theme colors if saved
  useEffect(() => {
    const savedTheme = localStorage.getItem('tvk_active_theme_config');
    if (savedTheme) {
      try {
        const t = JSON.parse(savedTheme);
        document.documentElement.style.setProperty('--primary', t.primary);
        document.documentElement.style.setProperty('--secondary', t.secondary);
        document.documentElement.style.setProperty('--primary-dark', t.accent);
        document.documentElement.style.setProperty('--primary-light', t.btn);
      } catch(e) {
        console.error("Failed to load theme", e);
      }
    }
  }, []);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  const t = translations[currentLang];

  const toggleLang = () => setCurrentLang(l => l === 'ta' ? 'en' : 'ta');

  const login = (token, username) => {
    localStorage.setItem('tvk_admin_token', token);
    localStorage.setItem('tvk_admin_user', username);
    setUser({ token, username });
  };

  const logout = () => {
    localStorage.removeItem('tvk_admin_token');
    localStorage.removeItem('tvk_admin_user');
    setUser(null);
  };

  return (
    <AppContext.Provider value={{ currentLang, toggleLang, t, siteConfig, user, login, logout, isDarkMode, toggleDarkMode }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
