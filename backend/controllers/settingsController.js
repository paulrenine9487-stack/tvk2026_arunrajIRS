const db = require('../config/db');

// Get settings formatted as key-value config object
exports.getSettings = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM settings');
    const config = {};
    rows.forEach(row => {
      let val = row.setting_value;
      // Try to parse json values (like arrays) if needed
      if (val && (val.startsWith('[') || val.startsWith('{'))) {
        try {
          val = JSON.parse(val);
        } catch (e) {
          // Keep as string
        }
      }
      config[row.setting_key] = val;
    });
    res.json(config);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update site settings
exports.updateSettings = async (req, res) => {
  const config = req.body;
  try {
    for (const key in config) {
      const val = config[key];
      const valStr = typeof val === 'object' ? JSON.stringify(val) : String(val);
      await db.query(
        'INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?',
        [key, valStr, valStr]
      );
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
