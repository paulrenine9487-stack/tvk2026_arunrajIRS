// fetchController - fetches external RSS/news content
const https = require('https');
const http = require('http');

// Helper to fetch XML/HTML content from URL recursively following redirects
function fetchUrlString(url, options = {}) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const defaultHeaders = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept-Language': 'ta-IN,ta;q=0.9,en-US;q=0.8,en;q=0.7'
    };
    
    const req = client.get(url, {
      headers: { ...defaultHeaders, ...options.headers },
      timeout: 5000
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const redirectUrl = new URL(res.headers.location, url).toString();
        fetchUrlString(redirectUrl, options).then(resolve).catch(reject);
        return;
      }
      
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => { resolve(data); });
    });
    
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Timeout'));
    });
    req.on('error', (err) => {
      reject(err);
    });
  });
}

// Parse Google News XML RSS Feed
function parseRss(xml) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = itemRegex.exec(xml)) !== null) {
    const content = match[1];
    const titleMatch = content.match(/<title>([\s\S]*?)<\/title>/);
    const linkMatch = content.match(/<link>([\s\S]*?)<\/link>/);
    const dateMatch = content.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
    const descMatch = content.match(/<description>([\s\S]*?)<\/description>/);
    
    if (titleMatch && linkMatch) {
      items.push({
        title: unescapeXml(titleMatch[1]),
        link: unescapeXml(linkMatch[1]),
        date: dateMatch ? unescapeXml(dateMatch[1]) : new Date().toUTCString(),
        description: descMatch ? unescapeXml(descMatch[1]) : ""
      });
    }
  }
  return items;
}

function unescapeXml(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function stripHtml(str) {
  if (!str) return '';
  return str.replace(/<[^>]*>/g, '').trim();
}

// Strip news publication suffix from title (e.g. " - Times of India")
function cleanTitle(title, lang) {
  const tamilSources = /\s+-\s+(Vikatan|Daily Thanthi|Dinamalar|Dinakaran|The Hindu|Zee News|Samayam Tamil|BBC News Tamil|Puthiyathalaimurai|Polimer News|News18 Tamil|Oneindia Tamil|Webdunia|Malai Malar|Samayam|ABP Nadu|News7 Tamil|Tamil Samayam|Hindutamil|Indian Express|மாலை மலர்|தினத்தந்தி|தினமலர்|தினகரன்|ஒன்இந்தியா|விகடன்|ஏபிபி நாடு|செய்திகள்|சமயம்)/i;
  const englishSources = /\s+-\s+(The Hindu|Indian Express|Times of India|NDTV|Hindustan Times|News18|India Today|Deccan Herald|Business Standard|Economic Times|Moneycontrol|Oneindia|Zee News|Mirror Now|Republic World|Times Now|The News Minute|Scroll|Wire|PIB|Tamil Nadu Government)/i;
  
  let clean = title;
  if (lang === 'ta') {
    clean = clean.replace(tamilSources, '');
  } else {
    clean = clean.replace(englishSources, '');
  }
  return clean.trim();
}

// Fetch article og:image and og:description
async function extractArticleMeta(url) {
  try {
    const html = await fetchUrlString(url);
    
    const ogImageMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i) ||
                         html.match(/<meta[^>]*content=["']([^"']+)["']/i) && html.match(/<meta[^>]*property=["']og:image["']/i);
    
    const ogDescMatch = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i) ||
                        html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
    
    let imageUrl = null;
    if (ogImageMatch) {
      const rawMatch = ogImageMatch[0];
      const valMatch = rawMatch.match(/content=["']([^"']+)["']/i);
      imageUrl = valMatch ? valMatch[1] : null;
    }
    
    let description = null;
    if (ogDescMatch) {
      const rawMatch = ogDescMatch[0];
      const valMatch = rawMatch.match(/content=["']([^"']+)["']/i);
      description = valMatch ? valMatch[1] : null;
    }
    
    return { imageUrl, description };
  } catch (e) {
    console.error("Failed to extract meta for", url, e.message);
    return { imageUrl: null, description: null };
  }
}

// Validate if image URL is accessible and is an image type
function validateImageUrl(url) {
  return new Promise((resolve) => {
    if (!url || !url.startsWith('http')) {
      resolve(false);
      return;
    }
    const client = url.startsWith('https') ? https : http;
    try {
      const parsedUrl = new URL(url);
      const req = client.request({
        method: 'HEAD',
        hostname: parsedUrl.hostname,
        path: parsedUrl.pathname + parsedUrl.search,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        },
        timeout: 3000
      }, (res) => {
        const contentType = res.headers['content-type'] || '';
        if (res.statusCode >= 200 && res.statusCode < 300 && contentType.startsWith('image/')) {
          resolve(true);
        } else {
          // Fallback to GET
          const getReq = client.get(url, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            },
            timeout: 3000
          }, (getRes) => {
            const getContentType = getRes.headers['content-type'] || '';
            resolve(getRes.statusCode === 200 && getContentType.startsWith('image/'));
            getRes.resume();
          });
          getReq.on('error', () => resolve(false));
        }
      });
      
      req.on('error', () => resolve(false));
      req.end();
    } catch (e) {
      resolve(false);
    }
  });
}

exports.fetchLatestNews = async (req, res) => {
  try {
    // 1. Get existing articles for duplicate checking
    const [existing] = await db.query('SELECT title_ta, title_en, original_link FROM news');
    const existingTitles = new Set();
    const existingLinks = new Set();

    existing.forEach(n => {
      if (n.title_ta) existingTitles.add(n.title_ta.toLowerCase().trim());
      if (n.title_en) existingTitles.add(n.title_en.toLowerCase().trim());
      if (n.original_link) existingLinks.add(n.original_link);
    });

    const feeds = [
      { url: 'https://news.google.com/rss/search?q=TVK+Vijay+OR+Tamilaga+Vettri+Kazhagam&hl=ta&gl=IN&ceid=IN:ta', lang: 'ta' },
      { url: 'https://news.google.com/rss/search?q=TVK+Vijay+OR+Tamilaga+Vettri+Kazhagam&hl=en-IN&gl=IN&ceid=IN:en', lang: 'en' }
    ];

    let addedCount = 0;
    const fetchLimit = 6;

    for (const feed of feeds) {
      try {
        console.log(`Fetching feed: ${feed.url}`);
        const xml = await fetchUrlString(feed.url);
        const feedItems = parseRss(xml);

        for (const item of feedItems) {
          if (addedCount >= fetchLimit) break;

          const cleanRawTitle = cleanTitle(item.title, feed.lang);

          if (existingTitles.has(cleanRawTitle.toLowerCase().trim()) || existingLinks.has(item.link)) {
            continue;
          }

          console.log(`Parsing meta for: ${cleanRawTitle}`);
          const meta = await extractArticleMeta(item.link);

          let imgUrl = meta.imageUrl;
          let isValidImg = false;
          if (imgUrl) {
            isValidImg = await validateImageUrl(imgUrl);
          }

          if (!isValidImg) {
            imgUrl = "images/welcome.jpg";
          }

          const pubDate = new Date(item.date);
          const formattedDate = !isNaN(pubDate.getTime()) ? pubDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0];

          const newArticle = {
            id: `fetched_news_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            category: "Press Releases",
            date: formattedDate,
            image_url: imgUrl,
            original_link: item.link,
            is_featured: false
          };

          const cleanDesc = stripHtml(meta.description || item.description || "");

          if (feed.lang === 'ta') {
            newArticle.title_ta = cleanRawTitle;
            newArticle.content_ta = cleanDesc || "செய்தியின் முழு விவரம் தவெக தலைமை அலுவலக ஊடகப் பிரிவில் விரைவில் வெளியிடப்படும்.";
            newArticle.title_en = "";
            newArticle.content_en = "Please add English translation of this article.";
          } else {
            newArticle.title_en = cleanRawTitle;
            newArticle.content_en = cleanDesc || "Press release details and official transcript will be published shortly by TVK Media Cell.";
            newArticle.title_ta = "";
            newArticle.content_ta = "இந்தக் கட்டுரையின் தமிழ் மொழிபெயர்ப்பை சேர்க்கவும்.";
          }

          // Write to DB
          await db.query(
            `INSERT INTO news (id, category, date, image_url, original_link, is_featured, is_breaking, is_latest, is_recommanded, status_active, title_en, title_ta, content_en, content_ta) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              newArticle.id, newArticle.category, newArticle.date, newArticle.image_url, newArticle.original_link,
              newArticle.is_featured, false, false, false, true,
              newArticle.title_en, newArticle.title_ta, newArticle.content_en, newArticle.content_ta
            ]
          );

          existingTitles.add(cleanRawTitle.toLowerCase().trim());
          existingLinks.add(item.link);
          addedCount++;
        }
      } catch (err) {
        console.error(`Feed ${feed.url} error:`, err.message);
      }
    }

    res.json({ success: true, addedCount });
  } catch (error) {
    console.error("RSS fetch error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};
