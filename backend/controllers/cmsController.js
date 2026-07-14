const db = require('../config/db');

// --- News API ---
exports.getNews = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM news ORDER BY date DESC, id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.saveNews = async (req, res) => {
  const { id, title_en, title_ta, content_en, content_ta, image_url, category, date, is_featured, is_breaking, is_latest, is_recommanded } = req.body;
  const targetId = id || `news_${Date.now()}`;
  try {
    const queryStr = `
      INSERT INTO news (id, category, date, image_url, is_featured, is_breaking, is_latest, is_recommanded, title_en, title_ta, content_en, content_ta)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE category=?, date=?, image_url=?, is_featured=?, is_breaking=?, is_latest=?, is_recommanded=?, title_en=?, title_ta=?, content_en=?, content_ta=?
    `;
    await db.query(queryStr, [
      targetId, category, date, image_url || null, !!is_featured, !!is_breaking, !!is_latest, !!is_recommanded, title_en || null, title_ta || null, content_en || null, content_ta || null,
      category, date, image_url || null, !!is_featured, !!is_breaking, !!is_latest, !!is_recommanded, title_en || null, title_ta || null, content_en || null, content_ta || null
    ]);
    res.json({ success: true, message: 'News saved successfully', id: targetId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteNews = async (req, res) => {
  try {
    await db.query('DELETE FROM news WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// --- Projects API ---
exports.getProjects = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM projects ORDER BY date DESC, id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.saveProject = async (req, res) => {
  const { id, title_en, title_ta, description_en, description_ta, status, location_en, location_ta, impact_en, impact_ta, date } = req.body;
  const targetId = id || `proj_${Date.now()}`;
  try {
    const queryStr = `
      INSERT INTO projects (id, title_en, title_ta, description_en, description_ta, status, location_en, location_ta, impact_en, impact_ta, date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE title_en=?, title_ta=?, description_en=?, description_ta=?, status=?, location_en=?, location_ta=?, impact_en=?, impact_ta=?, date=?
    `;
    await db.query(queryStr, [
      targetId, title_en || null, title_ta || null, description_en || null, description_ta || null, status || 'ongoing', location_en || null, location_ta || null, impact_en || null, impact_ta || null, date || null,
      title_en || null, title_ta || null, description_en || null, description_ta || null, status || 'ongoing', location_en || null, location_ta || null, impact_en || null, impact_ta || null, date || null
    ]);
    res.json({ success: true, id: targetId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    await db.query('DELETE FROM projects WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// --- Gallery API ---
exports.getGallery = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM gallery ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.saveGallery = async (req, res) => {
  const { id, image_url, caption_en, caption_ta, date } = req.body;
  const targetId = id || `gal_${Date.now()}`;
  const targetDate = date || new Date().toISOString().split('T')[0];
  try {
    const queryStr = `
      INSERT INTO gallery (id, image_url, caption_en, caption_ta, date)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE image_url=?, caption_en=?, caption_ta=?, date=?
    `;
    await db.query(queryStr, [
      targetId, image_url, caption_en || null, caption_ta || null, targetDate,
      image_url, caption_en || null, caption_ta || null, targetDate
    ]);
    res.json({ success: true, id: targetId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteGallery = async (req, res) => {
  try {
    await db.query('DELETE FROM gallery WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// --- Videos API ---
exports.getVideos = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM videos ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.saveVideo = async (req, res) => {
  const { id, title_en, title_ta, video_url, thumbnail_url, date } = req.body;
  const targetId = id || `vid_${Date.now()}`;
  const targetDate = date || new Date().toISOString().split('T')[0];
  try {
    const queryStr = `
      INSERT INTO videos (id, title_en, title_ta, video_url, thumbnail_url, date)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE title_en=?, title_ta=?, video_url=?, thumbnail_url=?, date=?
    `;
    await db.query(queryStr, [
      targetId, title_en || null, title_ta || null, video_url, thumbnail_url || null, targetDate,
      title_en || null, title_ta || null, video_url, thumbnail_url || null, targetDate
    ]);
    res.json({ success: true, id: targetId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteVideo = async (req, res) => {
  try {
    await db.query('DELETE FROM videos WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// --- Grievance API ---
exports.submitGrievance = async (req, res) => {
  const { name, phone, email, ward, type, description } = req.body;
  
  if (!name || !phone || !ward || !type || !description) {
    return res.status(400).json({ error: 'All required fields must be filled' });
  }

  const trackingId = 'TVK-' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 1000);
  const currentDate = new Date().toISOString().split('T')[0];
  
  try {
    await db.query(
      'INSERT INTO grievances (id, name, phone, email, ward, problem_type, details, date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [trackingId, name, phone, email || '', ward, type, description, currentDate, 'pending']
    );
    res.json({ success: true, trackingId, message: 'Grievance submitted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getGrievances = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM grievances ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
