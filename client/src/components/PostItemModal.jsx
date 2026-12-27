import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ImagePlus,
  Link as LinkIcon,
  Loader2,
  Lock,
  PackageCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { createItem, getApiErrorMessage } from '../api/itemsApi';
import { ITEM_CATEGORIES } from '../constants/categories';
import { getTodayDateInput } from '../utils/formatters';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export default function PostItemModal({ isOpen, onClose, onCreated, onNotify }) {
  const [type, setType] = useState('Lost');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(ITEM_CATEGORIES[0]);
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(getTodayDateInput);
  const [description, setDescription] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [pin, setPin] = useState('');

  const [imageMode, setImageMode] = useState('file');
  const [imageFile, setImageFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [urlPreviewError, setUrlPreviewError] = useState(false);

  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!imageFile) {
      setFilePreviewUrl('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setFilePreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [imageFile]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  function handleSelectedFile(file) {
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setFormError('Please upload a JPG, PNG, WebP, or GIF image.');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setFormError('Image file size must be 5 MB or smaller.');
      return;
    }

    setFormError('');
    setImageFile(file);
  }

  function handleClearImage() {
    setImageFile(null);
    setImageUrlInput('');
    setUrlPreviewError(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function resetForm() {
    setType('Lost');
    setTitle('');
    setCategory(ITEM_CATEGORIES[0]);
    setLocation('');
    setDate(getTodayDateInput());
    setDescription('');
    setContactName('');
    setContactPhone('');
    setPin('');
    handleClearImage();
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const trimmedTitle = title.trim();
    const trimmedLocation = location.trim();
    const trimmedDate = date.trim();
    const trimmedDescription = description.trim();
    const trimmedContactName = contactName.trim();
    const trimmedContactPhone = contactPhone.trim();
    const trimmedImageUrl = imageUrlInput.trim();
    const trimmedPin = pin.trim();

    if (
      !trimmedTitle ||
      !trimmedLocation ||
      !trimmedDate ||
      !trimmedDescription ||
      !trimmedContactName ||
      !trimmedContactPhone
    ) {
      setFormError('Please fill in all required fields.');
      return;
    }

    if (!/^\d{4}$/.test(trimmedPin)) {
      setFormError('Please enter a valid 4-digit numeric PIN.');
      return;
    }

    if (
      imageMode === 'url' &&
      trimmedImageUrl &&
      !trimmedImageUrl.startsWith('http://') &&
      !trimmedImageUrl.startsWith('https://') &&
      !trimmedImageUrl.startsWith('data:image/')
    ) {
      setFormError('Image URL must start with http:// or https://');
      return;
    }

    const formData = new FormData();
    formData.append('type', type);
    formData.append('title', trimmedTitle);
    formData.append('category', category);
    formData.append('location', trimmedLocation);
    formData.append('date', trimmedDate);
    formData.append('description', trimmedDescription);
    formData.append('contactName', trimmedContactName);
    formData.append('contactPhone', trimmedContactPhone);
    formData.append('pin', trimmedPin);

    if (imageMode === 'file' && imageFile) {
      formData.append('image', imageFile);
    } else if (imageMode === 'url' && trimmedImageUrl) {
      formData.append('imageUrl', trimmedImageUrl);
    }

    setSubmitting(true);
    try {
      const created = await createItem(formData);
      onNotify?.('Item reported successfully!', 'success');
      resetForm();
      onCreated(created);
      onClose();
    } catch (error) {
      const message = getApiErrorMessage(error, 'Failed to submit item report.');
      setFormError(message);
      onNotify?.(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const activePreviewUrl =
    imageMode === 'file'
      ? filePreviewUrl
      : imageUrlInput.trim() && !urlPreviewError
        ? imageUrlInput.trim()
        : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-item-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <div>
            <h2 id="post-item-title" className="text-lg font-semibold text-zinc-100">
              Post Lost or Found Item
            </h2>
            <p className="text-xs text-zinc-400">
              Share clear details so students on campus can identify and return it quickly.
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5">
          {formError && (
            <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-zinc-400">
              Report Type
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('Lost')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition-all ${
                  type === 'Lost'
                    ? 'border-rose-500/60 bg-rose-500/15 text-rose-300 shadow-sm'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <AlertCircle className="h-4 w-4" />
                <span>I Lost Something</span>
              </button>

              <button
                type="button"
                onClick={() => setType('Found')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition-all ${
                  type === 'Found'
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300 shadow-sm'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <PackageCheck className="h-4 w-4" />
                <span>I Found Something</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="item-title" className="mb-1.5 block text-sm font-medium text-zinc-300">
                Item Title <span className="text-rose-400">*</span>
              </label>
              <input
                id="item-title"
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Blue Hydro Flask, Student ID Card, AirPods Case"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="item-category" className="mb-1.5 block text-sm font-medium text-zinc-300">
                Category <span className="text-rose-400">*</span>
              </label>
              <select
                id="item-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-zinc-900 text-zinc-100">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="item-date" className="mb-1.5 block text-sm font-medium text-zinc-300">
                Date {type === 'Lost' ? 'Lost' : 'Found'} <span className="text-rose-400">*</span>
              </label>
              <input
                id="item-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="item-location" className="mb-1.5 block text-sm font-medium text-zinc-300">
                Campus Location <span className="text-rose-400">*</span>
              </label>
              <input
                id="item-location"
                type="text"
                required
                maxLength={120}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Central Library 2nd Floor, CS Block Room 304, Main Canteen"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="item-description" className="mb-1.5 block text-sm font-medium text-zinc-300">
                Description <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="item-description"
                rows={3}
                required
                maxLength={1500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe color, brand, stickers, or any identifying details..."
                className="w-full resize-none rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-zinc-300">
                Contact Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="contact-name"
                type="text"
                required
                maxLength={80}
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-medium text-zinc-300">
                Contact Phone <span className="text-rose-400">*</span>
              </label>
              <input
                id="contact-phone"
                type="tel"
                required
                maxLength={30}
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="e.g., +91 98765 43210"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="item-pin" className="mb-1.5 block text-sm font-medium text-zinc-300">
                4-Digit Secret PIN <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="item-pin"
                  type="password"
                  inputMode="numeric"
                  pattern="\d{4}"
                  maxLength={4}
                  required
                  autoComplete="new-password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="Enter 4-digit PIN (e.g., 1234)"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 py-2.5 pl-10 pr-3.5 text-sm tracking-widest text-zinc-100 placeholder:tracking-normal placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <p className="mt-1.5 text-xs text-zinc-400">
                Save this 4-digit PIN to resolve or delete your post later.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-zinc-300">
                Item Photo <span className="text-xs font-normal text-zinc-500">(optional)</span>
              </span>
              <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setImageMode('file');
                    setUrlPreviewError(false);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors ${
                    imageMode === 'file'
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload</span>
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors ${
                    imageMode === 'url'
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <LinkIcon className="h-3.5 w-3.5" />
                  <span>Image URL</span>
                </button>
              </div>
            </div>

            {imageMode === 'file' ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const droppedFile = e.dataTransfer.files?.[0];
                  handleSelectedFile(droppedFile);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition-colors ${
                  isDragging
                    ? 'border-indigo-400 bg-indigo-500/10'
                    : 'border-zinc-700/80 bg-zinc-950/60 hover:border-zinc-600 hover:bg-zinc-950'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => handleSelectedFile(e.target.files?.[0])}
                  className="hidden"
                />
                <ImagePlus className="h-7 w-7 text-zinc-400" />
                <p className="mt-2 text-sm font-medium text-zinc-300">
                  Click to choose a photo or drag and drop
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  PNG, JPG, WebP or GIF up to 5 MB
                </p>
              </div>
            ) : (
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => {
                  setImageUrlInput(e.target.value);
                  setUrlPreviewError(false);
                }}
                placeholder="https://example.com/item-photo.jpg"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            )}

            {activePreviewUrl && (
              <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                <img
                  src={activePreviewUrl}
                  alt="Preview"
                  onError={() => {
                    if (imageMode === 'url') setUrlPreviewError(true);
                  }}
                  className="max-h-52 w-full object-cover"
                />
                <div className="flex items-center justify-between border-t border-zinc-800 bg-zinc-900/90 px-3 py-2 text-xs text-zinc-400">
                  <span className="truncate">
                    {imageMode === 'file' && imageFile
                      ? `${imageFile.name} (${(imageFile.size / 1024).toFixed(0)} KB)`
                      : 'Image preview'}
                  </span>
                  <button
                    type="button"
                    onClick={handleClearImage}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-rose-400 transition-colors hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            )}

            {imageMode === 'url' && urlPreviewError && imageUrlInput.trim() && (
              <p className="text-xs text-amber-400">
                Could not load preview from this URL. Make sure it points directly to an image.
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-colors hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{submitting ? 'Submitting...' : 'Submit Report'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
