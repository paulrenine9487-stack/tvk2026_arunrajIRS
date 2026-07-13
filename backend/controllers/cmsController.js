const db = require('../config/db');

// ================== NEWS CONTROLLER ==================
exports.getNews = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM news ORDER BY date DESC, created_at DESC');
    // Convert SQL boolean numeric values 0/1 back to JavaScript booleans
    const formatted = rows.map(r => ({
      ...r,
      is_featured: !!r.is_featured,
      is_breaking: !!r.is_breaking,
      is_latest: !!r.is_latest,
      is_recommanded: !!r.is_recommanded,
      status_active: !!r.status_active
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.saveNews = async (req, res) => {
  const article = req.body;
  if (!article.id) {
    article.id = `news_${Date.now()}`;
  }
  
  try {
    await db.query(
      `INSERT INTO news (id, category, date, image_url, original_link, is_featured, is_breaking, is_latest, is_recommanded, status_active, title_en, title_ta, content_en, content_ta) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE category=?, date=?, image_url=?, original_link=?, is_featured=?, is_breaking=?, is_latest=?, is_recommanded=?, status_active=?, title_en=?, title_ta=?, content_en=?, content_ta=?`,
      [
        article.id, article.category, article.date, article.image_url || null, article.original_link || null,
        !!article.is_featured, !!article.is_breaking, !!article.is_latest, !!article.is_recommanded, article.status_active !== false,
        article.title_en || null, article.title_ta || null, article.content_en || null, article.content_ta || null,
        // Updates
        article.category, article.date, article.image_url || null, article.original_link || null,
        !!article.is_featured, !!article.is_breaking, !!article.is_latest, !!article.is_recommanded, article.status_active !== false,
        article.title_en || null, article.title_ta || null, article.content_en || null, article.content_ta || null
      ]
    );
    res.json({ success: true, id: article.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteNews = async (req, res) => {
  try {
    await db.query('DELETE FROM news WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================== PROJECTS CONTROLLER ==================
exports.getProjects = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM projects ORDER BY date DESC, created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.saveProject = async (req, res) => {
  const project = req.body;
  if (!project.id) {
    project.id = `proj_${Date.now()}`;
  }

  try {
    await db.query(
      `INSERT INTO projects (id, title_en, title_ta, description_en, description_ta, status, location_en, location_ta, impact_en, impact_ta, date) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title_en=?, title_ta=?, description_en=?, description_ta=?, status=?, location_en=?, location_ta=?, impact_en=?, impact_ta=?, date=?`,
      [
        project.id, project.title_en || null, project.title_ta || null, project.description_en || null, project.description_ta || null,
        project.status || 'ongoing', project.location_en || null, project.location_ta || null, project.impact_en || null, project.impact_ta || null,
        project.date || null,
        // Updates
        project.title_en || null, project.title_ta || null, project.description_en || null, project.description_ta || null,
        project.status || 'ongoing', project.location_en || null, project.location_ta || null, project.impact_en || null, project.impact_ta || null,
        project.date || null
      ]
    );
    res.json({ success: true, id: project.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    await db.query('DELETE FROM projects WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================== GALLERY CONTROLLER ==================
exports.getGallery = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM gallery ORDER BY date DESC, created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.saveGallery = async (req, res) => {
  const item = req.body;
  if (!item.id) {
    item.id = `gal_${Date.now()}`;
  }

  try {
    await db.query(
      `INSERT INTO gallery (id, caption_en, caption_ta, image_url, date) 
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE caption_en=?, caption_ta=?, image_url=?, date=?`,
      [
        item.id, item.caption_en || null, item.caption_ta || null, item.image_url, item.date,
        // Updates
        item.caption_en || null, item.caption_ta || null, item.image_url, item.date
      ]
    );
    res.json({ success: true, id: item.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteGallery = async (req, res) => {
  try {
    await db.query('DELETE FROM gallery WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================== VIDEOS CONTROLLER ==================
exports.getVideos = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM videos ORDER BY date DESC, created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.saveVideo = async (req, res) => {
  const video = req.body;
  if (!video.id) {
    video.id = `vid_${Date.now()}`;
  }

  try {
    await db.query(
      `INSERT INTO videos (id, title_en, title_ta, video_url, thumbnail_url, date) 
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title_en=?, title_ta=?, video_url=?, thumbnail_url=?, date=?`,
      [
        video.id, video.title_en || null, video.title_ta || null, video.video_url, video.thumbnail_url || null, video.date,
        // Updates
        video.title_en || null, video.title_ta || null, video.video_url, video.thumbnail_url || null, video.date
      ]
    );
    res.json({ success: true, id: video.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteVideo = async (req, res) => {
  try {
    await db.query('DELETE FROM videos WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================== GRIEVANCES CONTROLLER ==================
exports.getGrievances = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM grievances ORDER BY date DESC, created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.submitGrievance = async (req, res) => {
  const petition = req.body;
  petition.id = `griev_${Date.now()}`;
  petition.date = new Date().toISOString().split('T')[0];
  petition.status = 'pending';

  try {
    await db.query(
      `INSERT INTO grievances (id, name, phone, email, ward, problem_type, details, date, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        petition.id, petition.name, petition.phone, petition.email || null,
        petition.ward, petition.problem_type, petition.details, petition.date, petition.status
      ]
    );
    res.json({ success: true, trackingId: petition.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
