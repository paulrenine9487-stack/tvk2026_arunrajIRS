import React, { createContext, useState, useEffect } from 'react';
import api from './services/api';

export const AppContext = createContext();

export const uiTranslations = {
  en: {
    nav_home: "Home",
    nav_about: "About Leader",
    nav_news: "News & Media",
    nav_categories: "Categories",
    nav_projects: "Welfare & Schemes",
    nav_services: "Public Services",
    nav_events: "Events",
    nav_voices: "Voices",
    nav_gallery: "Gallery",
    nav_videos: "Video Feeds",
    nav_grievance: "Grievance",
    nav_contact: "Contact Us",
    nav_admin: "Admin Control",
    breaking_news: "Breaking News",
    featured_tag: "Featured News",
    sidebar_title: "Latest Updates",
    filter_all: "All News",
    filter_constituency: "Constituency Work",
    filter_welfare: "Welfare Activities",
    filter_press: "Press Releases",
    filter_greetings: "Greetings & Wishes",
    filter_official: "Official Events",
    filter_party: "Party Activities",
    search_placeholder: "Search updates...",
    read_more: "Read More",
    about_title: "Tiruchengodu MLA & Commercial Taxes Minister",
    about_badge: "Hon'ble Minister & Tiruchengodu MLA",
    profile_mla_name: "Dr. K. G. Arunraj",
    profile_mla_title: "Cabinet Minister for Commercial Taxes & Registration & Tiruchengodu MLA",
    profile_mla_bio_1: "Dr. K. G. Arunraj is the Cabinet Minister for Commercial Taxes & Registration of Tamil Nadu and the elected Member of Legislative Assembly (MLA) representing the Tiruchengodu constituency. Combining his medical degree (MBBS) and 15 years of administrative experience as an Ex-IRS officer (Income Tax Consultant), he works to deliver transparent digital services, modern cooperative handloom modernization, and robust welfare programs to the people.",
    profile_mla_bio_2: "His priority areas include expanding multi-specialty wing building works at Tiruchengodu Government Hospital, modernizing cooperative handloom weaver colonies with solar-powered weaver inputs, launching free UPSC & TNPSC competitive coaching centers, and implementing digital deed registration reforms to eliminate intermediaries.",
    about_minister_label: "Minister Portfolio",
    highlight_1_title: "Commercial Taxes & Registration",
    highlight_1_desc: "Launching digital e-filing system and transparent registration reforms.",
    highlight_2_title: "Constituency Work",
    highlight_2_desc: "Focusing on local governance, ward grievances, and developmental infrastructure.",
    highlight_3_title: "Welfare Activities",
    highlight_3_desc: "Providing solar weaver kits, multi-specialty clinics, and training academies.",
    highlight_4_title: "MLA Petition Desk",
    highlight_4_desc: "Fast resolution of public petitions and citizen requirements.",
    gallery_title: "Photo Gallery",
    videos_title: "Video Feeds",
    projects_title: "TVK Constituency Development Schemes",
    projects_subtitle: "Key welfare activities and infrastructure development projects currently underway in Tiruchengodu",
    proj_status_completed: "Completed",
    proj_status_ongoing: "Ongoing",
    proj_status_planned: "Planned",
    proj_impact: "Key Impact",
    proj_location: "Location",
    grievance_title: "Submit Petition to Your MLA",
    grievance_subtitle: "Directly bring ward issues, water supply, handloom weaving challenges, or local infrastructure requirements to the attention of MLA & Minister Dr. K. G. Arunraj.",
    grievance_intro: "Fill out the grievance petition form below. Your request will be securely tracked and inspected directly by the Namakkal constituency office.",
    griev_step_1: "Submit Petition Details",
    griev_step_2: "Receive Tracking ID",
    griev_step_3: "On-site Field Inspection",
    form_name: "Your Full Name",
    form_phone: "Contact Mobile Number",
    form_email: "Email Address",
    form_ward: "Select Your Ward",
    form_type: "Issue Category",
    form_desc: "Detailed Description of Grievance",
    form_desc_placeholder: "Provide street name, location references, and specific details of the petition...",
    form_submit: "Submit Grievance Petition",
    form_submitting: "Submitting...",
    form_success: "Thank you! Your grievance petition has been successfully registered. Tracking ID: ",
    form_error: "Please fill in all required fields correctly.",
    footer_about_desc: "Official citizens engagement portal of Dr. K. G. Arunraj, MLA of Tiruchengodu constituency & Hon'ble Cabinet Minister for Commercial Taxes & Registration, Government of Tamil Nadu.",
    footer_links_title: "Quick Links",
    footer_contact_title: "TVK Legislative Office Address",
    footer_newsletter_title: "Newsletter Registration",
    footer_newsletter_desc: "Subscribe to receive weekly press updates and developmental reports directly in your inbox.",
    footer_newsletter_btn: "Join",
    footer_newsletter_success: "Subscribed successfully!",
    footer_copyright: "All Rights Reserved. Tamilaga Vettri Kazhagam.",
    stat_votes_label: "Total Votes Polled",
    stat_margin_label: "Winning Margin",
    stat_projects_label: "Development Works",
    stat_grievance_label: "Petitions Resolved"
  },
  ta: {
    nav_home: "முகப்பு",
    nav_about: "சட்டமன்ற உறுப்பினர் பற்றி",
    nav_news: "செய்திகள்",
    nav_categories: "பிரிவுகள்",
    nav_projects: "மக்கள் நலத்திட்டங்கள்",
    nav_services: "பொது சேவைகள்",
    nav_events: "நிகழ்வுகள்",
    nav_voices: "மக்கள் குரல்",
    nav_gallery: "புகைப்படங்கள்",
    nav_videos: "காணொளிகள்",
    nav_grievance: "மனுக்கள்",
    nav_contact: "தொடர்புக்கு",
    nav_admin: "அதிகாரப்பூர்வ பக்கம்",
    breaking_news: "முக்கிய செய்திகள்",
    featured_tag: "சிறப்பு செய்தி",
    sidebar_title: "சமீபத்திய செய்திகள்",
    filter_all: "அனைத்து செய்திகள்",
    filter_constituency: "தொகுதி பணிகள்",
    filter_welfare: "நலத்திட்ட உதவிகள்",
    filter_press: "அறிக்கைகள்",
    filter_greetings: "வாழ்த்துக்கள்",
    filter_official: "அதிகாரப்பூர்வ நிகழ்வுகள்",
    filter_party: "கட்சி செயல்பாடுகள்",
    search_placeholder: "செய்திகளைத் தேடுக...",
    read_more: "மேலும் படிக்க",
    about_title: "திருச்செங்கோடு சட்டமன்ற உறுப்பினர் & அமைச்சர்",
    about_badge: "மாண்புமிகு அமைச்சர் & திருச்செங்கோடு சட்டமன்ற உறுப்பினர்",
    profile_mla_name: "டாக்டர் கே. ஜி. அருண்ராஜ்",
    profile_mla_title: "வணிகவரி மற்றும் பதிவுத் துறை அமைச்சர் & திருச்செங்கோடு சட்டமன்ற உறுப்பினர்",
    profile_mla_bio_1: "டாக்டர் கே. ஜி. அருண்ராஜ் (Ex-IRS, MBBS) அவர்கள் மாண்புமிகு தமிழக அரசின் வணிகவரி மற்றும் பதிவுத் துறை அமைச்சராகவும், திருச்செங்கோடு சட்டமன்ற தொகுதி உறுப்பினராகவும் (MLA) மக்கள் பணியாற்றி வருகிறார். சிவில் சர்வீசஸ் மற்றும் அரசுத்துறையில் 15 ஆண்டுகள் பணியாற்றிய நிர்வாக அனுபவத்தின் அடிப்படையில், வணிகவரி மற்றும் பத்திரப்பதிவுத்துறையை நவீனப்படுத்தி, தொகுதி வளர்ச்சிப் பணிகளை முன்னெடுத்து வருகிறார்.",
    profile_mla_bio_2: "அரசு மருத்துவமனைகளில் பன்னோக்கு சிறப்பு சிகிச்சை பிரிவுகளை மேம்படுத்தல், கூட்டுறவு கைத்தறி நெசவாளர் குடும்பங்களுக்கு சூரிய சக்தி நவீன கருவிகள் வழங்குதல், நாமக்கல் மாவட்ட இளைஞர்களுக்கான இலவச சிவில் சர்வீசஸ் அகாடமி அமைத்தல் மற்றும் பத்திரப்பதிவை இடைத்தரகர்கள் இன்றி எளிமையாக்குதல் ஆகியவற்றில் தீவிர கவனம் செலுத்தி வருகிறார்.",
    about_minister_label: "அமைச்சரவை துறை",
    highlight_1_title: "வணிகவரி & பத்திரப்பதிவு",
    highlight_1_desc: "டிஜிட்டல் e-வரி தாக்கல் மற்றும் பத்திரப்பதிவு சீர்திருத்தங்கள்.",
    highlight_2_title: "திருச்செங்கோடு எம்.எல்.ஏ",
    highlight_2_desc: "திருச்செங்கோடு தொகுதி மக்களின் தேவைகளுக்கு முன்னுரிமை அளித்து மக்கள் பணியாற்றுதல்.",
    highlight_3_title: "நலத்திட்ட உதவிகள்",
    highlight_3_desc: "கூட்டுறவு நெசவாளர்களுக்கு சோலார் கருவிகள், மருத்துவ மற்றும் போட்டித் தேர்வு பயிலகம்.",
    highlight_4_title: "குறைதீர்ப்பு முகாம்",
    highlight_4_desc: "திருச்செங்கோடு நகராட்சி மற்றும் வார்டு பிரச்சனைகளுக்கு விரைவான தீர்வு காணுதல்.",
    gallery_title: "புகைப்பட கேலரி",
    videos_title: "காணொளிகள்",
    projects_title: "தவெக மக்கள் திட்டங்கள்",
    projects_subtitle: "திருச்செங்கோடு தொகுதியில் நடைபெறும் முக்கிய மக்கள் நலத் திட்டங்களின் விபரம்",
    proj_status_completed: "நிறைவடைந்தது",
    proj_status_ongoing: "தொடர்கிறது",
    proj_status_planned: "திட்டமிடப்பட்டுள்ளது",
    proj_impact: "மக்கள் பயன்பாடு",
    proj_location: "இடம்",
    grievance_title: "உங்கள் சட்டமன்ற உறுப்பினரிடம் மனு கொடுங்கள்",
    grievance_subtitle: "உங்கள் வார்டு மற்றும் பகுதி பிரச்சனைகளை நேரடியாக திருச்செங்கோடு சட்டமன்ற உறுப்பினர் அமைச்சர் டாக்டர் கே. ஜி. அருண்ராஜ் அவர்களின் கவனத்திற்கு கொண்டு செல்லுங்கள்.",
    grievance_intro: "திருச்செங்கோடு பகுதியில் குடிநீர் தட்டுப்பாடு, அரசு மருத்துவமனை, கைத்தறி நெசவு, அல்லது வடிகால் பிரச்சனைகள் இருந்தால் கீழே உள்ள படிவத்தில் மனுவை சமர்ப்பிக்கவும். உடனடியாக நடவடிக்கை எடுக்கப்படும்.",
    griev_step_1: "விபரங்களை ஆன்லைனில் பதிவு செய்தல்",
    griev_step_2: "மனு எண் பெறுதல்",
    griev_step_3: "நேரடி கள ஆய்வு",
    form_name: "உங்கள் முழு பெயர்",
    form_phone: "தொடர்பு தொலைபேசி எண்",
    form_email: "மின்னஞ்சல் முகவரி",
    form_ward: "உங்களது வார்டை தேர்வு செய்க",
    form_type: "பிரச்சனையின் வகை",
    form_desc: "மனுவின் விரிவான விபரம்",
    form_desc_placeholder: "பிரச்சனை உள்ள இடம், தெருவின் பெயர் மற்றும் அடையாளங்களை திருச்செங்கோடு பகுதிக்குள் விரிவாக விவரிக்கவும்...",
    form_submit: "மனுவைச் சமர்ப்பி",
    form_submitting: "சமர்ப்பிக்கப்படுகிறது...",
    form_success: "நன்றி! உங்கள் மனு வெற்றிகரமாக சட்டமன்ற உறுப்பினர் அலுவலகத்தில் சமர்ப்பிக்கப்பட்டது. மனு எண்: ",
    form_error: "தயவுசெய்து அனைத்து விபரங்களையும் சரியாக நிரப்பவும்.",
    footer_about_desc: "திருச்செங்கோடு தொகுதி சட்டமன்ற உறுப்பினரும் மாண்புமிகு வணிகவரி மற்றும் பதிவுத் துறை அமைச்சருமான டாக்டர் கே. ஜி. அருண்ராஜ் அவர்களின் அதிகாரப்பூர்வ மக்கள் தொடர்பு இணையதளம்.",
    footer_links_title: "இணைப்புகள்",
    footer_contact_title: "தவெக தொகுதி அலுவலக முகவரி",
    footer_newsletter_title: "இணைந்திருங்கள்",
    footer_newsletter_desc: "திருச்செங்கோடு தொகுதி வளர்ச்சிப் பணிகள் மற்றும் கொள்கைகள் குறித்த விபரங்களை மின்னஞ்சலில் பெறுக.",
    footer_newsletter_btn: "பதிவு செய்",
    footer_newsletter_success: "மின்னஞ்சல் பதிவு செய்யப்பட்டது!",
    footer_copyright: "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை. தமிழக வெற்றி கழகம்.",
    stat_votes_label: "மொத்த வாக்குகள்",
    stat_margin_label: "வெற்றி வித்தியாசம்",
    stat_projects_label: "வளர்ச்சி திட்டங்கள்",
    stat_grievance_label: "தீர்க்கப்பட்ட மனுக்கள்"
  }
};

export const AppProvider = ({ children }) => {
  const [currentLang, setCurrentLang] = useState(localStorage.getItem('tvk_tiruchengodu_lang') || 'ta');
  const [siteConfig, setSiteConfig] = useState({});
  const [allNews, setAllNews] = useState([]);
  const [allProjects, setAllProjects] = useState([]);
  const [allGallery, setAllGallery] = useState([]);
  const [allVideos, setAllVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState(null);

  // Sync lang changes to local storage
  useEffect(() => {
    localStorage.setItem('tvk_tiruchengodu_lang', currentLang);
    document.documentElement.setAttribute('lang', currentLang);
  }, [currentLang]);

  // Load configuration and data from APIs
  const refreshData = async () => {
    try {
      const [settingsRes, newsRes, projRes, galRes, vidRes] = await Promise.all([
        api.get('/settings'),
        api.get('/news'),
        api.get('/projects'),
        api.get('/gallery'),
        api.get('/videos')
      ]);

      setSiteConfig(settingsRes.data);
      setAllNews(newsRes.data);
      setAllProjects(projRes.data);
      setAllGallery(galRes.data);
      setAllVideos(vidRes.data);
    } catch (err) {
      console.error('Error refreshing portal configuration from database:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const getCategoryTamil = (cat) => {
    const categories = {
      "Constituency Work": "தொகுதி பணிகள்",
      "Welfare Activities": "நலத்திட்ட உதவிகள்",
      "Press Releases": "அறிக்கைகள்",
      "Greetings & Wishes": "வாழ்த்துக்கள்",
      "Official Events": "அதிகாரப்பூர்வ நிகழ்வுகள்",
      "Party Activities": "கட்சி செயல்பாடுகள்"
    };
    return categories[cat] || cat;
  };

  const formatDateString = (dateStr) => {
    if (!dateStr) return '';
    const dateObj = new Date(dateStr);
    if (isNaN(dateObj.getTime())) return dateStr;

    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    if (currentLang === 'en') {
      return dateObj.toLocaleDateString('en-US', options);
    } else {
      const monthsTamil = [
        "ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", 
        "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"
      ];
      return `${dateObj.getDate()} ${monthsTamil[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
    }
  };

  const t = uiTranslations[currentLang];

  return (
    <AppContext.Provider value={{
      currentLang,
      setCurrentLang,
      siteConfig,
      setSiteConfig,
      allNews,
      setAllNews,
      allProjects,
      allGallery,
      allVideos,
      refreshData,
      getCategoryTamil,
      formatDateString,
      t,
      loading,
      activeCategoryFilter,
      setActiveCategoryFilter
    }}>
      {children}
    </AppContext.Provider>
  );
};
