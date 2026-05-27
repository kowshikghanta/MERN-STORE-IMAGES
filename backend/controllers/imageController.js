import fs from 'fs';
import path from 'path';
import Image from '../models/Image.js';

const REGISTRY_PATH = './data/registry.json';

// Ensure data folder and registry file exist
const ensureLocalDBExists = () => {
  const dir = path.dirname(REGISTRY_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(REGISTRY_PATH)) {
    fs.writeFileSync(REGISTRY_PATH, JSON.stringify([], null, 2));
  }
};

// Read local JSON database
const readLocalDB = () => {
  ensureLocalDBExists();
  try {
    const data = fs.readFileSync(REGISTRY_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading local JSON db:', err);
    return [];
  }
};

// Write local JSON database
const writeLocalDB = (data) => {
  ensureLocalDBExists();
  try {
    fs.writeFileSync(REGISTRY_PATH, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing local JSON db:', err);
  }
};

// @desc    Upload an image
// @route   POST /api/images/upload
// @access  Public
export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const isMongoConnected = req.app.get('isMongoConnected');
    
    // Prepare metadata
    const imageData = {
      originalName: req.file.originalname,
      filename: req.file.filename,
      path: `uploads/${req.file.filename}`,
      size: req.file.size,
      mimeType: req.file.mimetype,
      createdAt: new Date()
    };

    let savedData;

    if (isMongoConnected) {
      // MongoDB Save
      savedData = await Image.create(imageData);
    } else {
      // Local Registry Save
      const db = readLocalDB();
      // Generate standard mock ID
      imageData._id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
      db.push(imageData);
      writeLocalDB(db);
      savedData = imageData;
    }

    res.status(201).json({
      success: true,
      message: 'Image uploaded successfully!',
      data: savedData
    });
  } catch (error) {
    console.error('Upload controller error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload image',
      error: error.message
    });
  }
};

// @desc    Get all images
// @route   GET /api/images
// @access  Public
export const getImages = async (req, res) => {
  try {
    const isMongoConnected = req.app.get('isMongoConnected');
    let images = [];

    if (isMongoConnected) {
      // Fetch from MongoDB
      images = await Image.find().sort({ createdAt: -1 });
    } else {
      // Fetch from Local Registry
      images = readLocalDB();
      // Sort by newest first
      images.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    res.status(200).json({
      success: true,
      count: images.length,
      data: images
    });
  } catch (error) {
    console.error('Get images controller error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve images',
      error: error.message
    });
  }
};

// @desc    Delete an image
// @route   DELETE /api/images/:id
// @access  Public
export const deleteImage = async (req, res) => {
  try {
    const { id } = req.params;
    const isMongoConnected = req.app.get('isMongoConnected');
    
    let targetImage = null;

    if (isMongoConnected) {
      // Retrieve from MongoDB
      targetImage = await Image.findById(id);
    } else {
      // Retrieve from Local Registry
      const db = readLocalDB();
      targetImage = db.find(img => img._id === id);
    }

    if (!targetImage) {
      return res.status(404).json({ success: false, message: 'Image not found' });
    }

    // Physical deletion of image file from disk
    const filePath = path.join('./', targetImage.path);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.warn(`Warning: Image file could not be deleted from disk: ${filePath}`, err.message);
      }
    }

    // Database metadata deletion
    if (isMongoConnected) {
      await Image.findByIdAndDelete(id);
    } else {
      let db = readLocalDB();
      db = db.filter(img => img._id !== id);
      writeLocalDB(db);
    }

    res.status(200).json({
      success: true,
      message: 'Image and metadata deleted successfully'
    });
  } catch (error) {
    console.error('Delete controller error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete image',
      error: error.message
    });
  }
};
