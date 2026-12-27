import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [120, 'Title cannot exceed 120 characters'],
  },
  type: {
    type: String,
    enum: {
      values: ['Lost', 'Found'],
      message: 'Type must be either Lost or Found',
    },
    required: [true, 'Item type (Lost or Found) is required'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
    maxlength: [120, 'Location cannot exceed 120 characters'],
  },
  date: {
    type: String,
    required: [true, 'Date is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1500, 'Description cannot exceed 1500 characters'],
  },
  contactName: {
    type: String,
    required: [true, 'Contact name is required'],
    trim: true,
    maxlength: [80, 'Contact name cannot exceed 80 characters'],
  },
  contactPhone: {
    type: String,
    required: [true, 'Contact phone is required'],
    trim: true,
    maxlength: [30, 'Contact phone cannot exceed 30 characters'],
  },
  imageUrl: {
    type: String,
    default: '',
    trim: true,
  },
  status: {
    type: String,
    enum: {
      values: ['Open', 'Resolved'],
      message: 'Status must be either Open or Resolved',
    },
    default: 'Open',
  },
  pinHash: {
    type: String,
    select: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

itemSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.pinHash;
    return ret;
  },
});

itemSchema.set('toObject', {
  transform: (_doc, ret) => {
    delete ret.pinHash;
    return ret;
  },
});

itemSchema.index({ createdAt: -1 });
itemSchema.index({ type: 1, status: 1 });
itemSchema.index({ category: 1 });

const Item = mongoose.model('Item', itemSchema);

export default Item;
