const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Security Middlewares
app.use(helmet({
  contentSecurityPolicy: false, // Turn off if it interferes with React inline styles or scripts in dev
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS Configuration
const allowedOrigins = [
  'http://localhost:5173', // Vite standard React development port
  'http://localhost:8000', // Express dev/prod port
];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS'));
    }
  },
  credentials: true
}));

// Rate Limiting to prevent API abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // limit each IP to 300 requests per windowMs
  message: { error: 'Too many requests from this IP, please try again later.' }
});
app.use('/api/', limiter);

// Express Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
// Serve uploads statically
app.use('/uploads', express.static(uploadsDir));

// Serve original images directory from project root
const rootImagesDir = path.join(__dirname, '..', 'images');
if (fs.existsSync(rootImagesDir)) {
  app.use('/images', express.static(rootImagesDir));
}

// ==================== MULTER UPLOAD SETUP ====================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, 'tvk-upload-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPG, PNG, GIF, WEBP, MP4, WEBM, and MOV are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE || '52428800') } // default 50MB for video support
});

// Expose public static path for compiled React build if available in production
const frontendBuildPath = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendBuildPath)) {
  app.use(express.static(frontendBuildPath));
}

// ==================== DATABASE & CONTROLLER IMPORTS ====================
const db = require('./config/db'); // Initialize MySQL pool
const authController = require('./controllers/authController');
const settingsController = require('./controllers/settingsController');
const cmsController = require('./controllers/cmsController');
const fetchController = require('./controllers/fetchController');
const authMiddleware = require('./middleware/auth');

// ==================== ROUTE CONFIGURATIONS ====================

// 1. Auth Routing
app.post('/api/auth/login', authController.login);

// 2. Settings Routing
app.get('/api/settings', settingsController.getSettings);
app.post('/api/settings', authMiddleware, settingsController.updateSettings);

// 3. News Routing
app.get('/api/news', cmsController.getNews);
app.post('/api/news', authMiddleware, cmsController.saveNews);
app.delete('/api/news/:id', authMiddleware, cmsController.deleteNews);
app.post('/api/news/fetch', authMiddleware, fetchController.fetchLatestNews);

// 4. Projects Routing
app.get('/api/projects', cmsController.getProjects);
app.post('/api/projects', authMiddleware, cmsController.saveProject);
app.delete('/api/projects/:id', authMiddleware, cmsController.deleteProject);

// 5. Gallery Routing
app.get('/api/gallery', cmsController.getGallery);
app.post('/api/gallery', authMiddleware, cmsController.saveGallery);
app.delete('/api/gallery/:id', authMiddleware, cmsController.deleteGallery);

// 6. Videos Routing
app.get('/api/videos', cmsController.getVideos);
app.post('/api/videos', authMiddleware, cmsController.saveVideo);
app.delete('/api/videos/:id', authMiddleware, cmsController.deleteVideo);

// 7. Grievance Routing
app.post('/api/grievances', cmsController.submitGrievance);
app.post('/api/grievance', cmsController.submitGrievance);
app.get('/api/grievances', authMiddleware, cmsController.getGrievances);
app.delete('/api/grievances/:id', authMiddleware, cmsController.deleteGrievance);
app.put('/api/grievances/:id/status', authMiddleware, cmsController.updateGrievanceStatus);



// 8. Upload File Route
app.post('/api/upload', authMiddleware, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ success: true, imageUrl: fileUrl });
});

// Error handling middleware for Multer/limits
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  if (err) {
    return res.status(400).json({ error: err.message });
  }
  next();
});

// Fallback route to serve React index.html for Single Page App routing
if (fs.existsSync(frontendBuildPath)) {
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendBuildPath, 'index.html'));
  });
} else {
  app.get('*', (req, res) => {
    res.status(404).send('Compiled frontend build not found. Running in API-only mode.');
  });
}

// Start Server
app.listen(PORT, () => {
  console.log(`Node/Express Server is running on port ${PORT}`);
});
