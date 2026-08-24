const prisma = require('../config/prisma');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// GET /api/categories - public
const listCategories = asyncHandler(async (req, res) => {
  const categories = await prisma.foodCategory.findMany({ orderBy: { name: 'asc' } });
  res.json({ success: true, data: categories });
});

// POST /api/admin/categories (ADMIN only)
const createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) throw new ApiError(400, 'Category name is required.');

  const existing = await prisma.foodCategory.findUnique({ where: { name: name.trim() } });
  if (existing) throw new ApiError(409, 'This category already exists.');

  const category = await prisma.foodCategory.create({ data: { name: name.trim() } });
  res.status(201).json({ success: true, message: 'Category created.', data: category });
});

// DELETE /api/admin/categories/:id (ADMIN only)
const deleteCategory = asyncHandler(async (req, res) => {
  const inUse = await prisma.foodDonation.count({ where: { categoryId: req.params.id } });
  if (inUse > 0) throw new ApiError(400, 'Cannot delete a category that is used by existing donations.');

  await prisma.foodCategory.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Category deleted.' });
});

module.exports = { listCategories, createCategory, deleteCategory };
