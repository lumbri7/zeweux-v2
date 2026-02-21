const prisma = require('../prismaClient');

/**
 * GET /api/admin/categories
 * Get all categories
 */
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      include: {
        subCategories: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            image: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error('❌ Get categories error:', error);
    next(error);
  }
};

/**
 * GET /api/admin/categories/:id
 * Get category by ID
 */
exports.getCategoryById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        subCategories: {
          where: { isActive: true },
        },
      },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error('❌ Get category error:', error);
    next(error);
  }
};

/**
 * POST /api/admin/categories
 * Create new category
 */
exports.createCategory = async (req, res, next) => {
  try {
    const { name, slug, description, image, subCategories } = req.body;

    // Validation
    if (!name || !slug) {
      return res.status(400).json({
        success: false,
        message: 'Name and slug are required',
      });
    }

    // Check if category already exists
    const existingCategory = await prisma.category.findFirst({
      where: {
        OR: [{ name }, { slug }],
      },
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: 'Category with this name or slug already exists',
      });
    }

    // Create category
    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description,
        image,
      },
    });

    // Create subcategories if provided
    if (subCategories && Array.isArray(subCategories) && subCategories.length > 0) {
      await prisma.subCategory.createMany({
        data: subCategories.map((sub) => ({
          name: sub.name,
          slug: sub.slug,
          description: sub.description,
          image: sub.image,
          categoryId: category.id,
        })),
      });
    }

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category,
    });
  } catch (error) {
    console.error('❌ Create category error:', error);
    next(error);
  }
};

/**
 * PUT /api/admin/categories/:id
 * Update category
 */
exports.updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, slug, description, image, subCategories } = req.body;

    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    // Check for duplicate name/slug (excluding current category)
    const duplicateCategory = await prisma.category.findFirst({
      where: {
        AND: [
          { id: { not: id } },
          { OR: [{ name }, { slug }] },
        ],
      },
    });

    if (duplicateCategory) {
      return res.status(409).json({
        success: false,
        message: 'Category with this name or slug already exists',
      });
    }

    // Update category
    const updatedCategory = await prisma.category.update({
      where: { id },
      data: {
        name,
        slug,
        description,
        image,
      },
    });

    // Update subcategories
    if (subCategories && Array.isArray(subCategories)) {
      // Delete existing subcategories
      await prisma.subCategory.deleteMany({
        where: { categoryId: id },
      });

      // Create new subcategories
      if (subCategories.length > 0) {
        await prisma.subCategory.createMany({
          data: subCategories.map((sub) => ({
            name: sub.name,
            slug: sub.slug,
            description: sub.description,
            image: sub.image,
            categoryId: id,
          })),
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: updatedCategory,
    });
  } catch (error) {
    console.error('❌ Update category error:', error);
    next(error);
  }
};

/**
 * DELETE /api/admin/categories/:id
 * Delete category (soft delete)
 */
exports.deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    // Soft delete (set isActive to false)
    await prisma.category.update({
      where: { id },
      data: { isActive: false },
    });

    // Also soft delete subcategories
    await prisma.subCategory.updateMany({
      where: { categoryId: id },
      data: { isActive: false },
    });

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    console.error('❌ Delete category error:', error);
    next(error);
  }
};
