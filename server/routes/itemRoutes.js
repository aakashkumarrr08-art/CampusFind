import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import mongoose from 'mongoose';
import Item from '../models/Item.js';
import upload, { uploadsDir } from '../middleware/upload.js';

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isSafeImageUrl(value) {
  if (!value) return true;
  return (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('data:image/') ||
    value.startsWith('/uploads/')
  );
}

async function removeUploadedFile(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return;
  const filename = path.basename(imageUrl);
  const filePath = path.join(uploadsDir, filename);
  await fs.unlink(filePath).catch(() => {});
}

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const { type, category, search, status } = req.query;
    const filter = {};

    if (type && type !== 'All' && ['Lost', 'Found'].includes(type)) {
      filter.type = type;
    }

    if (status && status !== 'All' && ['Open', 'Resolved'].includes(status)) {
      filter.status = status;
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search && search.trim()) {
      const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { title: safePattern },
        { description: safePattern },
        { location: safePattern },
        { category: safePattern },
      ];
    }

    const items = await Item.find(filter).sort({ createdAt: -1 }).lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// GET /api/items/stats
router.get('/stats', async (_req, res, next) => {
  try {
    const [total, lost, found, resolved] = await Promise.all([
      Item.countDocuments({}),
      Item.countDocuments({ type: 'Lost', status: 'Open' }),
      Item.countDocuments({ type: 'Found', status: 'Open' }),
      Item.countDocuments({ status: 'Resolved' }),
    ]);

    res.json({ total, lost, found, resolved });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    const item = await Item.findById(id).lean();
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', upload.single('image'), async (req, res, next) => {
  let uploadedImageUrl = '';

  try {
    const {
      title,
      type,
      category,
      location,
      date,
      description,
      contactName,
      contactPhone,
      imageUrl: rawImageUrl,
    } = req.body;

    if (req.file) {
      uploadedImageUrl = `/uploads/${req.file.filename}`;
    }

    const trimmedImageUrl = typeof rawImageUrl === 'string' ? rawImageUrl.trim() : '';
    if (!uploadedImageUrl && trimmedImageUrl && !isSafeImageUrl(trimmedImageUrl)) {
      return res.status(400).json({
        message: 'Image URL must start with http://, https://, or be a valid image upload',
      });
    }

    const finalImageUrl = uploadedImageUrl || trimmedImageUrl;

    const item = await Item.create({
      title,
      type,
      category,
      location,
      date,
      description,
      contactName,
      contactPhone,
      imageUrl: finalImageUrl,
    });

    res.status(201).json(item);
  } catch (err) {
    if (uploadedImageUrl) {
      await removeUploadedFile(uploadedImageUrl);
    }
    next(err);
  }
});

// PATCH /api/items/:id/resolve
router.patch('/:id/resolve', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    item.status = item.status === 'Open' ? 'Resolved' : 'Open';
    const updatedItem = await item.save();

    res.json(updatedItem);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/items/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    const deletedItem = await Item.findByIdAndDelete(id);
    if (!deletedItem) {
      return res.status(404).json({ message: 'Item not found' });
    }

    await removeUploadedFile(deletedItem.imageUrl);

    res.json({
      message: 'Item deleted successfully',
      id: deletedItem._id,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
