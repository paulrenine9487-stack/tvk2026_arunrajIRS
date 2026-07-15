const db = require('../config/db');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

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
exports.deleteGrievance = async (req, res) => {
  try {
    await db.query('DELETE FROM grievances WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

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

    // Send beautiful confirmation email to admin and user
    const toEmails = [process.env.SMTP_USER];
    if (email) toEmails.push(email);

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: toEmails.join(', '),
      subject: `New Grievance Received - ${trackingId}`,
      attachments: [{
        filename: 'tvklogo.png',
        path: path.join(__dirname, '../../frontend/public/images/tvklogo.png'),
        cid: 'tvklogo'
      }],
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #222222; max-width: 600px; margin: 0 auto; color: #ffffff;">
          <!-- Header -->
          <div style="background-color: #9c101c; text-align: center; padding: 30px 20px;">
            <img src="cid:tvklogo" alt="TVK Logo" style="width: 80px; height: 80px; object-fit: cover; border-radius: 50%; border: 2px solid #ffd700;" />
            <h1 style="color: #ffd700; margin: 15px 0 5px 0; font-size: 26px; font-weight: bold;">தமிழக வெற்றி கழகம்</h1>
            <p style="color: #ffffff; margin: 0; font-size: 15px;">Dr. K. G. Arunraj | MLA Grievance Cell</p>
          </div>
          
          <!-- Body -->
          <div style="padding: 30px 20px;">
            <h2 style="color: #ffcccc; border-bottom: 1px solid #444; padding-bottom: 15px; margin-top: 0; font-weight: normal; font-size: 20px;">Grievance Details Form</h2>
            
            <table style="width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 15px;">
              <tr>
                <td style="padding: 15px; border: 1px solid #333; width: 35%; font-weight: bold; color: #dddddd;">Tracking ID</td>
                <td style="padding: 15px; border: 1px solid #333; color: #aaaaaa;">${trackingId}</td>
              </tr>
              <tr>
                <td style="padding: 15px; border: 1px solid #333; font-weight: bold; color: #dddddd;">Full Name</td>
                <td style="padding: 15px; border: 1px solid #333; color: #aaaaaa;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 15px; border: 1px solid #333; font-weight: bold; color: #dddddd;">Phone</td>
                <td style="padding: 15px; border: 1px solid #333; color: #ffd700;">${phone}</td>
              </tr>
              <tr>
                <td style="padding: 15px; border: 1px solid #333; font-weight: bold; color: #dddddd;">Email</td>
                <td style="padding: 15px; border: 1px solid #333; color: #66b3ff; text-decoration: none;">${email || 'N/A'}</td>
              </tr>
              <tr>
                <td style="padding: 15px; border: 1px solid #333; font-weight: bold; color: #dddddd;">Ward No</td>
                <td style="padding: 15px; border: 1px solid #333; color: #aaaaaa;">${ward}</td>
              </tr>
              <tr>
                <td style="padding: 15px; border: 1px solid #333; font-weight: bold; color: #dddddd;">Issue Category</td>
                <td style="padding: 15px; border: 1px solid #333; color: #aaaaaa;">${type}</td>
              </tr>
              <tr>
                <td style="padding: 15px; border: 1px solid #333; font-weight: bold; color: #dddddd;">Description</td>
                <td style="padding: 15px; border: 1px solid #333; color: #aaaaaa; line-height: 1.5;">${description}</td>
              </tr>
            </table>
            
            <p style="text-align: center; color: #888888; font-size: 14px; margin-top: 35px; line-height: 1.5;">
              This is an automated confirmation. We will review your petition and direct it to the concerned ward engineers shortly.
            </p>
          </div>
        </div>
      `
    };
    
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("Error sending email: ", error);
      } else {
        console.log("Email sent: " + info.response);
      }
    });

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

exports.updateGrievanceStatus = async (req, res) => {
  const { id } = req.params;
  const { status, message } = req.body;
  try {
    const [existing] = await db.query('SELECT * FROM grievances WHERE id=?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Grievance not found' });
    }
    const grievance = existing[0];
    await db.query('UPDATE grievances SET status=? WHERE id=?', [status, id]);
    
    // If status is resolved/solved and an email exists, notify the petitioner
    if (status === 'resolved' && grievance.email) {
      const mailOptions = {
        from: process.env.SMTP_USER,
        to: grievance.email,
        subject: `Update on your Grievance - ${grievance.id}`,
        attachments: [{
          filename: 'tvklogo.png',
          path: path.join(__dirname, '../../frontend/public/images/tvklogo.png'),
          cid: 'tvklogo'
        }],
        html: `
          <div style="font-family: Arial, sans-serif; background-color: #222222; max-width: 600px; margin: 0 auto; color: #ffffff;">
            <!-- Header -->
            <div style="background-color: #9c101c; text-align: center; padding: 30px 20px;">
              <img src="cid:tvklogo" alt="TVK Logo" style="width: 80px; height: 80px; object-fit: cover; border-radius: 50%; border: 2px solid #ffd700;" />
              <h1 style="color: #ffd700; margin: 15px 0 5px 0; font-size: 26px; font-weight: bold;">தமிழக வெற்றி கழகம்</h1>
              <p style="color: #ffffff; margin: 0; font-size: 15px;">Dr. K. G. Arunraj | MLA Grievance Cell</p>
            </div>
            
            <!-- Body -->
            <div style="padding: 30px 20px;">
              <h2 style="color: #10b981; border-bottom: 1px solid #444; padding-bottom: 15px; margin-top: 0; font-weight: normal; font-size: 20px;">Grievance Status Update</h2>
              
              <p style="font-size: 15px; line-height: 1.5; color: #dddddd; margin-bottom: 20px;">
                Dear <strong>${grievance.name}</strong>,<br><br>
                The status of your grievance has been updated by the admin team. Please find the details below:
              </p>

              <table style="width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 15px;">
                <tr>
                  <td style="padding: 15px; border: 1px solid #333; width: 35%; font-weight: bold; color: #dddddd;">Tracking ID</td>
                  <td style="padding: 15px; border: 1px solid #333; color: #aaaaaa;">${grievance.id}</td>
                </tr>
                <tr>
                  <td style="padding: 15px; border: 1px solid #333; font-weight: bold; color: #dddddd;">Issue Category</td>
                  <td style="padding: 15px; border: 1px solid #333; color: #aaaaaa;">${grievance.problem_type}</td>
                </tr>
                <tr>
                  <td style="padding: 15px; border: 1px solid #333; font-weight: bold; color: #dddddd;">Description</td>
                  <td style="padding: 15px; border: 1px solid #333; color: #aaaaaa; line-height: 1.5;">${grievance.details}</td>
                </tr>
                <tr>
                  <td style="padding: 15px; border: 1px solid #333; font-weight: bold; color: #dddddd;">Current Status</td>
                  <td style="padding: 15px; border: 1px solid #333; color: #10b981; font-weight: bold; text-transform: uppercase;">${status}</td>
                </tr>
                ${message ? `
                <tr>
                  <td style="padding: 15px; border: 1px solid #333; font-weight: bold; color: #dddddd;">Admin Note</td>
                  <td style="padding: 15px; border: 1px solid #333; color: #ffd700; line-height: 1.5;">${message}</td>
                </tr>
                ` : ''}
              </table>
              
              <p style="text-align: center; color: #888888; font-size: 14px; margin-top: 35px; line-height: 1.5;">
                Thank you for bringing this to our attention. Let's build a better constituency together.
              </p>
            </div>
          </div>
        `
      };
      
      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error("Error sending resolution email: ", error);
        } else {
          console.log("Resolution email sent: " + info.response);
        }
      });
    }

    res.json({ success: true, message: 'Status updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
