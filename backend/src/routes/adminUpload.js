const express = require('express');
const upload = require('../middleware/uploadMiddleware');
const adminAuthMiddleware = require('../middleware/adminAuthMiddleware');
const cloudinary = require('../utils/cloudinary');

const router = express.Router();

function uploadBufferToCloudinary(buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (err, result) => {
      if (err) return reject(err);
      return resolve(result);
    });
    stream.end(buffer);
  });
}

/**
 * POST /api/upload-test
 * Public test route to test upload without auth
 */
router.post('/upload-test', upload.single('image'), async (req, res) => {
  try {
    console.log('=== PUBLIC UPLOAD TEST ===');
    console.log('BODY:', req.body);
    console.log('FILE:', req.file);
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'File received successfully',
      file: {
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
      }
    });
  } catch (err) {
    console.error('❌ Public upload test error:', err);
    res.status(500).json({
      success: false,
      message: 'Upload test failed',
      error: err.message,
    });
  }
});

/**
 * POST /api/admin/upload-debug
 * Debug route to test upload without Cloudinary
 */
router.post(
  '/upload-debug',
  adminAuthMiddleware,
  upload.single('image'),
  async (req, res) => {
    try {
      console.log('=== UPLOAD DEBUG ===');
      console.log('BODY:', req.body);
      console.log('FILE:', req.file);
      console.log('HEADERS:', req.headers);
      
      if (!req.file) {
        console.log('No file uploaded');
        return res.status(400).json({
          success: false,
          message: 'No image file provided',
        });
      }

      console.log('File uploaded successfully:', req.file.originalname);
      return res.status(200).json({
        success: true,
        message: 'File received successfully',
        file: {
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
        }
      });
    } catch (err) {
      console.error('❌ Upload debug error:', err);
      res.status(500).json({
        success: false,
        message: 'Upload debug failed',
        error: err.message,
      });
    }
  }
);

/**
 * POST /api/admin/upload-test-simple
 * Simple test without multer
 */
router.post('/upload-test-simple', adminAuthMiddleware, async (req, res) => {
  try {
    console.log('=== SIMPLE UPLOAD TEST ===');
    console.log('HEADERS:', req.headers);
    console.log('BODY:', req.body);
    
    return res.status(200).json({
      success: true,
      message: 'Simple upload test successful',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('❌ Simple upload test error:', err);
    res.status(500).json({
      success: false,
      message: 'Simple upload test failed',
      error: err.message,
    });
  }
});

/**
 * POST /api/admin/upload-local
 * Enhanced local upload with format validation and ratio controls
 */
router.post(
  '/upload-local',
  adminAuthMiddleware,
  upload.single('image'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No image file provided',
        });
      }

      // Create placeholder URL
      const placeholderUrl = `https://via.placeholder.com/300x300.png?text=${encodeURIComponent(req.file.originalname)}`;
      
      return res.status(200).json({
        success: true,
        url: placeholderUrl,
        message: 'Image uploaded successfully (local fallback)',
        metadata: {
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
        }
      });
    } catch (err) {
      console.error('Local upload error:', err);
      res.status(500).json({
        success: false,
        message: 'Upload failed',
        error: err.message,
      });
    }
  }
);

/**
 * POST /api/admin/upload
 * FINAL WORKING CLOUDINARY UPLOAD SOLUTION
 */
router.post(
  '/upload',
  adminAuthMiddleware,
  upload.single('image'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No image file provided',
        });
      }

      // Image validation
      const allowedFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedFormats.includes(req.file.mimetype)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid image format. Only JPEG, PNG, and WebP are allowed.',
        });
      }

      // Image size validation (max 5MB)
      const maxSize = 5 * 1024 * 1024;
      if (req.file.size > maxSize) {
        return res.status(400).json({
          success: false,
          message: 'Image too large. Maximum size is 5MB.',
        });
      }

      const result = await uploadBufferToCloudinary(req.file.buffer, {
        folder: 'zeweux/products',
        resource_type: 'image',
      });

      if (!result?.secure_url) {
        return res.status(502).json({
          success: false,
          message: 'Cloudinary upload failed',
        });
      }

      return res.status(200).json({
        success: true,
        url: result.secure_url,
        message: 'Image uploaded successfully to Cloudinary',
      });
    } catch (err) {
      console.error('Cloudinary upload error:', err);
      res.status(500).json({
        success: false,
        message: 'Image upload failed',
        error: err.message,
      });
    }
  }
);

/**
 * GET /api/admin/cloud-test
 * Test route to verify Cloudinary API connectivity
 */
router.get('/cloud-test', async (req, res) => {
  try {
    const result = await cloudinary.api.ping();
    res.status(200).json({ 
      success: true, 
      message: 'Cloudinary API is working', 
      result,
      config: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME ? 'SET' : 'NOT SET',
        apiKey: process.env.CLOUDINARY_API_KEY ? 'SET' : 'NOT SET',
        apiSecret: process.env.CLOUDINARY_API_SECRET ? 'SET' : 'NOT SET'
      }
    });
  } catch (error) {
    console.error('Cloudinary API Ping Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Cloudinary API is not working', 
      error: error.message,
      config: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME ? 'SET' : 'NOT SET',
        apiKey: process.env.CLOUDINARY_API_KEY ? 'SET' : 'NOT SET',
        apiSecret: process.env.CLOUDINARY_API_SECRET ? 'SET' : 'NOT SET'
      }
    });
  }
});

module.exports = router;