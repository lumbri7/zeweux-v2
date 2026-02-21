const multer = require('multer');

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    console.log("📁 Upload middleware - File received:", {
      fieldname: file.fieldname,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size
    });
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      return cb(null, true);
    }
    return cb(new Error('Only image files are allowed'), false);
  },
});

// Handle multiple files with flexible field names
const uploadProductImages = (req, res, next) => {
  console.log("🔍 Upload middleware triggered");
  console.log("🔍 Content-Type:", req.get('Content-Type'));
  console.log("🔍 Request body keys:", Object.keys(req.body || {}));
  
  // Try different field names that frontend might be using
  const tryUpload = (fieldName) => {
    return new Promise((resolve, reject) => {
      upload.array(fieldName, 5)(req, res, (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  };
  
  // Try 'images' first, then fallback to other common field names
  tryUpload('images')
    .catch(() => tryUpload('image'))
    .catch(() => tryUpload('files'))
    .catch(() => tryUpload('productImages'))
    .then(() => {
      console.log("✅ Files uploaded successfully:", req.files?.length || 0);
      console.log("📁 Uploaded files:", req.files?.map(f => f.originalname) || []);
      
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No image files found. Please upload at least one image with field name 'images', 'image', 'files', or 'productImages'"
        });
      }
      
      next();
    })
    .catch((err) => {
      console.error("❌ Upload error:", err);
      return res.status(400).json({
        success: false,
        message: err.message || 'File upload failed'
      });
    });
};

module.exports = uploadProductImages;
