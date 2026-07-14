import React from 'react';

const voices = [
  { text: '"குடிநீர் பிரச்சனைகாக நான் மனு அளித்த 10 நாட்களில் எங்கள் தெருவிற்கு புதிய குடிநீர் இணைப்பு வழங்கப்பட்டு குடிநீர் தட்டுப்பாடு முழுமையாக தீர்க்கப்பட்டது. எம்.எல்.ஏ அலுவலகத்திற்கு எனது மனமார்ந்த நன்றி!"', author: 'இரா. சுப்பிரமணியன்', org: 'முடிச்சூர் குடியிருப்பு சங்கம்' },
  { text: '"திருச்செங்கோட்டில் அமைக்கப்பட்டுள்ள தவெக இலவச அரசுத் தேர்வு பயிலகம் ஏழை மாணவர்களுக்கு ஒரு வரப்பிரசாதம். இங்கு சிறந்த புத்தகங்களும் பயிற்சியும் இலவசமாக வழங்கப்படுகிறது."', author: 'அ. கவிதா', org: 'TNPSC தேர்வர், திருச்செங்கோடு' },
  { text: '"மழைக்காலங்களில் எங்கள் பகுதியில் வெள்ளநீர் தேங்குவது வழக்கம். இந்த ஆண்டு பருவமழைக்கு முன்னதாகவே வடிகால் தூர்வாரப்பட்டதால் வெள்ள அபாயம் முற்றிலும் தவிர்க்கப்பட்டது."', author: 'கே. ரமேஷ்', org: 'கைலாசம்பாளையம் குடியிருப்பாளர்' },
  { text: '"ஏழை மாணவர்களுக்கு கல்வி உதவி மற்றும் தொழில்நுட்ப கைத்தறி நேசவாளர் குடும்பங்களுக்கு கருவிகள் வழங்கப்பட்டன. நன்றி அருண்ராஜ் அவர்களே!"', author: 'மு. லட்சுமி', org: 'சுய உதவி குழு, கொக்கரயன்பேட்டை' },
  { text: '"ரோடு மறுவடிவமைப்பு பணியால் எங்கள் தொழிலகங்கள் சென்றடைவதற்கான வழி மேம்பட்டது. தவெக சார்பில் நடக்கும் சேவைகள் மக்களுக்கு உண்மையிலேயே பயனளிக்கின்றன."', author: 'வெ. அரவிந்தன்', org: 'தொழிலதிபர், மல்லசமுத்திரம்' },
  { text: '"தெருவிளக்கு பழுது உடனடியாக சரி செய்யப்பட்டது. மனு செய்த இரண்டு நாட்களில் பதில் வந்தது — இது முன்பு நம்ப முடியாத அனுபவம்!"', author: 'நா. சரவணன்', org: 'வார்டு 14 குடியிருப்பாளர்' },
];

export default function Voices() {
  return (
    <div style={{ minHeight: '80vh', backgroundColor: 'var(--bg-card)', paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div className="container">
        <div className="category-ribbon" style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-title)', fontSize: '2rem', color: 'var(--primary)', margin: 0 }}>
            மக்கள் குரல் & சான்றுகள்
          </h1>
          <span className="ribbon-decor">Citizen Testimonials</span>
        </div>

        <div className="voices-grid">
          {voices.map(({ text, author, org }) => (
            <div className="voice-card" key={author}>
              <div className="voice-rating">
                {[...Array(5)].map((_, i) => <i key={i} className="fas fa-star"></i>)}
              </div>
              <p className="voice-text">{text}</p>
              <div className="voice-author">
                <div className="author-avatar" style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '1.1rem', flexShrink: 0 }}>
                  {author[0]}
                </div>
                <div className="author-info">
                  <h5>{author}</h5>
                  <span>{org}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
