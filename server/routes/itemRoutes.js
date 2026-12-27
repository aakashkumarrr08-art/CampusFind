import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import mongoose from 'mongoose';
import Item from '../models/Item.js';
import upload, { uploadsDir } from '../middleware/upload.js';
import {
  hashPin,
  isValidFourDigitPin,
  normalizePinInput,
  verifyAdminPin,
  verifyPin,
} from '../utils/pin.js';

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

function authorizeItemMutation(req, res, item) {
  const submittedPin = normalizePinInput(req.body?.pin ?? req.get('x-item-pin'));
  if (!submittedPin) {
    res.status(403).json({
      message: 'Incorrect PIN. Only the item poster or admin can perform this action.',
    });
    return false;
  }

  if (verifyAdminPin(submittedPin)) {
    return true;
  }

  if (!item.pinHash) {
    res.status(403).json({
      message: "Invalid PIN. Use the poster's 4-digit PIN or Admin PIN.",
    });
    return false;
  }

  if (verifyPin(submittedPin, item.pinHash)) {
    return true;
  }

  res.status(403).json({
    message: 'Incorrect PIN. Only the item poster or admin can perform this action.',
  });
  return false;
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
      pin: rawPin,
    } = req.body;

    if (req.file) {
      uploadedImageUrl = `/uploads/${req.file.filename}`;
    }

    const pin = normalizePinInput(rawPin);
    if (!isValidFourDigitPin(pin)) {
      if (uploadedImageUrl) {
        await removeUploadedFile(uploadedImageUrl);
      }
      return res.status(400).json({
        message: 'A 4-digit numeric PIN is required.',
      });
    }

    const trimmedImageUrl = typeof rawImageUrl === 'string' ? rawImageUrl.trim() : '';
    if (!uploadedImageUrl && trimmedImageUrl && !isSafeImageUrl(trimmedImageUrl)) {
      if (uploadedImageUrl) {
        await removeUploadedFile(uploadedImageUrl);
      }
      return res.status(400).json({
        message: 'Image URL must start with http://, https://, or be a valid image upload',
      });
    }

    const finalImageUrl = uploadedImageUrl || trimmedImageUrl;
    const pinHash = hashPin(pin);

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
      pinHash,
    });

    const sanitizedItem = item.toObject();
    delete sanitizedItem.pinHash;

    res.status(201).json(sanitizedItem);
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

    const item = await Item.findById(id).select('+pinHash');
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (!authorizeItemMutation(req, res, item)) {
      return;
    }

    item.status = item.status === 'Open' ? 'Resolved' : 'Open';
    const updatedItem = await item.save();
    const sanitizedItem = updatedItem.toObject();
    delete sanitizedItem.pinHash;

    res.json(sanitizedItem);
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

    const item = await Item.findById(id).select('+pinHash');
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (!authorizeItemMutation(req, res, item)) {
      return;
    }

    await item.deleteOne();
    await removeUploadedFile(item.imageUrl);

    res.json({
      message: 'Item deleted successfully',
      id: item._id,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
