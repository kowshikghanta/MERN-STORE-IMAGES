import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import connectDB from './config/db.js';
import upload from './middleware/upload.js';
import { uploadImage, getImages, deleteImage } from './controllers/imageController.js';

// Load Environment Variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend integration
app.use(cors({
  origin: '*', // Allows all origins for local testing convenience
  methods: ['GET', 'POST', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));

// Core parsing middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images statically
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Root health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    database: app.get('isMongoConnected') ? 'MongoDB' : 'Local JSON Registry',
    timestamp: new Date()
  });
});

// API Routes
app.post('/api/images/upload', upload.single('image'), uploadImage);
app.get('/api/images', getImages);
app.delete('/api/images/:id', deleteImage);

// Global Error Handler for Multer & Server Errors
app.use((err, req, res, next) => {
  console.error('Error occurred:', err.message);
  
  if (err instanceof Error && err.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File too large. Maximum allowed size is 5MB.'
    });
  }

  res.status(500).json({
    success: false,
    message: 'An internal server error occurred',
    error: err.message
  });
});

// Start Server & Connect Database
const startServer = async () => {
  const isMongoConnected = await connectDB();
  app.set('isMongoConnected', isMongoConnected);
  
  app.listen(PORT, () => {
    console.log('\x1b[32m%s\x1b[0m', '🚀 Backend Server Running!');
    console.log('\x1b[35m%s\x1b[0m', `   Local Access:  http://localhost:${PORT}`);
    console.log('\x1b[35m%s\x1b[0m', `   Health Check:  http://localhost:${PORT}/api/health`);
    console.log('\x1b[34m%s\x1b[0m', `   Mode:          ${isMongoConnected ? 'MongoDB Mode' : 'Local Fallback Mode'}`);
  });
};

startServer();
