const prisma = require('../prismaClient');
const cloudinary = require('../utils/cloudinary');

function uploadToCloudinary(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'zeweux/products', resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );
    stream.end(buffer);
  });
}

/**
 * GET /api/admin/products
 * Fetch all products (paginated)
 */
exports.getProducts = async (req, res, next) => {
  try {
    const { limit = 50, skip = 0 } = req.query;

    const products = await prisma.product.findMany({
      take: parseInt(limit),
      skip: parseInt(skip),
      orderBy: { createdAt: 'desc' },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        subCategory: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    const total = await prisma.product.count();

    res.status(200).json({
      success: true,
      data: products,
      total,
      limit: parseInt(limit),
      skip: parseInt(skip),
    });
  } catch (error) {
    console.error('❌ Get products error:', error);
    next(error);
  }
};

/**
 * GET /api/admin/products/:id
 * Fetch single product
 */
exports.getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        subCategory: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('❌ Get product error:', error);
    next(error);
  }
};

/**
 * POST /api/admin/products
 * Create new product
 */
exports.createProduct = async (req, res, next) => {
  try {
    const {
      sku,
      name,
      description,
      category,
      costPrice,
      sellingPrice,
      originalPrice,
      discountPercent,
      stock,
      sizes,
      colors,
      isPOD,
      gsm,
      baseFabric,
    } = req.body;

    console.log("REQUEST BODY:", req.body);
    console.log("REQUEST FILES:", req.files);

    // Validate required fields
    if (!sku || !name || !sellingPrice) {
      return res.status(400).json({
        success: false,
        message: "SKU, name, and selling price are required",
      });
    }

    // Validate pricing logic
    if (costPrice && sellingPrice && costPrice > sellingPrice) {
      return res.status(400).json({
        success: false,
        message: "Cost price cannot be greater than selling price",
      });
    }

    // Validate reasonable markup (max 500%)
    if (costPrice && sellingPrice && (sellingPrice / costPrice) > 6) {
      return res.status(400).json({
        success: false,
        message: "Markup is too high. Selling price cannot be more than 500% above cost price",
      });
    }

    // Handle both file uploads and image URLs
    let imageUrls = [];
    
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      // Upload new files to Cloudinary
      console.log("📁 Uploading new files to Cloudinary...");
      const uploaded = await Promise.all(
        req.files.map((file) => uploadToCloudinary(file.buffer))
      );
      imageUrls = uploaded.map((r) => r.secure_url).filter(Boolean);
      
      if (imageUrls.length !== req.files.length) {
        return res.status(500).json({
          success: false,
          message: "Failed to upload all images to Cloudinary",
        });
      }
    } else if (req.body.images && Array.isArray(req.body.images)) {
      // Use existing image URLs from request body
      console.log("🔗 Using existing image URLs from request body...");
      imageUrls = req.body.images.filter(url => url && typeof url === 'string');
    }

    if (imageUrls.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one product image is required (either upload files or provide image URLs)",
      });
    }

    // Create product
    const product = await prisma.product.create({
      data: {
        sku,
        name,
        description,
        // Handle both string and object format for category
        categoryId: typeof category === 'string' ? category : (category?.id || null),
        costPrice: costPrice || 0,
        sellingPrice,
        originalPrice: originalPrice || sellingPrice,
        discountPercent: discountPercent || null,
        stock: stock || 0,
        sizes: sizes || [],
        colors: colors || [],
        images: imageUrls,
        isPOD: isPOD || false,
        gsm: gsm || null,
        baseFabric: baseFabric || null,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    console.error('❌ Create product error:', error);
    next(error);
  }
};

/**
 * PUT /api/admin/products/:id
 * Update product
 */
exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      sku,
      name,
      description,
      category,
      costPrice,
      sellingPrice,
      originalPrice,
      discountPercent,
      stock,
      sizes,
      colors,
      images,
      isPOD,
      gsm,
      baseFabric,
    } = req.body;

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Validate pricing logic if prices are being updated
    if (costPrice !== undefined && sellingPrice !== undefined) {
      if (costPrice > sellingPrice) {
        return res.status(400).json({
          success: false,
          message: "Cost price cannot be greater than selling price",
        });
      }
      
      // Validate reasonable markup (max 500%)
      if ((sellingPrice / costPrice) > 6) {
        return res.status(400).json({
          success: false,
          message: "Markup is too high. Selling price cannot be more than 500% above cost price",
        });
      }
    }

    // If SKU is being changed, check for duplicates
    if (sku && sku !== product.sku) {
      const existingSku = await prisma.product.findUnique({
        where: { sku },
      });
      if (existingSku) {
        return res.status(409).json({
          success: false,
          message: 'Product with this SKU already exists',
        });
      }
    }

    // Update product
    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        sku: sku || product.sku,
        name: name || product.name,
        description: description || product.description,
        // Handle both string and object format for category
        categoryId: category !== undefined ? (typeof category === 'string' ? category : (category?.id || null)) : product.categoryId,
        costPrice: costPrice !== undefined ? costPrice : product.costPrice,
        sellingPrice: sellingPrice || product.sellingPrice,
        originalPrice: originalPrice !== undefined ? originalPrice : product.originalPrice,
        discountPercent: discountPercent !== undefined ? discountPercent : product.discountPercent,
        stock: stock !== undefined ? stock : product.stock,
        sizes: sizes || product.sizes,
        colors: colors || product.colors,
        images: images || product.images,
        isPOD: isPOD !== undefined ? isPOD : product.isPOD,
        gsm: gsm !== undefined ? gsm : product.gsm,
        baseFabric: baseFabric || product.baseFabric,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct,
    });
  } catch (error) {
    console.error('❌ Update product error:', error);
    next(error);
  }
};

/**
 * PATCH /api/admin/products/:id/status
 * Update product status
 */
exports.updateProductStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || (status !== 'active' && status !== 'inactive')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be "active" or "inactive"',
      });
    }

    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: { status },
    });

    res.status(200).json({
      success: true,
      message: 'Product status updated successfully',
      data: updatedProduct,
    });
  } catch (error) {
    console.error('❌ Update product status error:', error);
    next(error);
  }
};

/**
 * DELETE /api/admin/products/:id
 * Delete product
 */
exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    await prisma.product.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('❌ Delete product error:', error);
    next(error);
  }
};
