import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ImageOff,
  Loader2,
  Lock,
  MapPin,
  Phone,
  RotateCcw,
  Tag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  deleteItem,
  fetchItemById,
  getApiErrorMessage,
  resolveImageUrl,
  toggleResolveItem,
} from '../api/itemsApi';
import { formatDate, formatRelativeTime } from '../utils/formatters';

export default function ItemDetailsModal({
  item,
  onClose,
  onItemUpdated,
  onItemDeleted,
  onNotify,
}) {
  const [details, setDetails] = useState(item);
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [actionPin, setActionPin] = useState('');
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    setDetails(item);
    setImageError(false);
    setCopied(false);
    setPendingAction(null);
    setActionPin('');
    setPinError('');
  }, [item]);

  useEffect(() => {
    if (!item?._id) return undefined;

    let cancelled = false;
    fetchItemById(item._id)
      .then((freshItem) => {
        if (!cancelled) {
          setDetails(freshItem);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [item?._id]);

  useEffect(() => {
    if (!item) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !resolving && !deleting) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, resolving, deleting, onClose]);

  if (!item || !details) return null;

  const resolvedImage = resolveImageUrl(details.imageUrl);
  const hasImage = Boolean(resolvedImage) && !imageError;
  const isResolved = details.status === 'Resolved';
  const isLost = details.type === 'Lost';

  async function handleCopyPhone() {
    const phone = details.contactPhone;
    if (!phone) return;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(phone);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = phone;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      onNotify?.('Phone number copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.('Failed to copy phone number.', 'error');
    }
  }

  function startPendingAction(action) {
    setPendingAction(action);
    setActionPin('');
    setPinError('');
  }

  function cancelPendingAction() {
    if (resolving || deleting) return;
    setPendingAction(null);
    setActionPin('');
    setPinError('');
  }

  async function handleConfirmAction(event) {
    event.preventDefault();
    const trimmedPin = actionPin.trim();

    if (!trimmedPin) {
      setPinError('Please enter your 4-digit PIN or Admin PIN.');
      return;
    }

    setPinError('');

    if (pendingAction === 'resolve') {
      setResolving(true);
      try {
        const updated = await toggleResolveItem(details._id, trimmedPin);
        setDetails(updated);
        onItemUpdated(updated);
        setPendingAction(null);
        setActionPin('');
        onNotify?.(
          updated.status === 'Resolved'
            ? 'Item marked as resolved!'
            : 'Item reopened.',
          'success'
        );
      } catch (error) {
        const message = getApiErrorMessage(error, 'Failed to update status.');
        setPinError(message);
        onNotify?.(message, 'error');
      } finally {
        setResolving(false);
      }
      return;
    }

    if (pendingAction === 'delete') {
      setDeleting(true);
      try {
        await deleteItem(details._id, trimmedPin);
        onNotify?.('Item deleted successfully.', 'success');
        onItemDeleted(details._id);
        onClose();
      } catch (error) {
        const message = getApiErrorMessage(error, 'Failed to delete item.');
        setPinError(message);
        onNotify?.(message, 'error');
        setDeleting(false);
      }
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="details-modal-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!resolving && !deleting) onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl"
      >
        <button
          type="button"
          disabled={resolving || deleting}
          onClick={onClose}
          aria-label="Close details"
          className="absolute right-4 top-4 z-10 rounded-xl border border-zinc-700/80 bg-zinc-950/80 p-2 text-zinc-300 backdrop-blur-md transition-colors hover:bg-zinc-800 hover:text-white disabled:opacity-50"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="overflow-y-auto">
          <div className="relative h-60 w-full border-b border-zinc-800 bg-zinc-950 sm:h-72">
            {hasImage ? (
              <img
                src={resolvedImage}
                alt={details.title}
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.08),_transparent_70%)] text-zinc-600">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900">
                  <ImageOff className="h-6 w-6 text-zinc-500" />
                </div>
                <span className="text-sm text-zinc-500">No photo provided</span>
              </div>
            )}
          </div>

          <div className="space-y-6 p-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {isResolved ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Resolved
                  </span>
                ) : null}

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                    isLost
                      ? 'border-rose-500/40 bg-rose-500/15 text-rose-400'
                      : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isLost ? 'bg-rose-400' : 'bg-emerald-400'
                    }`}
                  />
                  {details.type}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800/80 px-3 py-1 text-xs font-medium text-zinc-300">
                  <Tag className="h-3 w-3 text-zinc-400" />
                  {details.category}
                </span>

                {details.createdAt && (
                  <span className="ml-auto inline-flex items-center gap-1 text-xs text-zinc-500">
                    <Clock className="h-3.5 w-3.5" />
                    Posted {formatRelativeTime(details.createdAt)}
                  </span>
                )}
              </div>

              <h2 id="details-modal-title" className="text-xl font-bold text-zinc-100 sm:text-2xl">
                {details.title}
              </h2>

              <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                {details.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-zinc-800/90 bg-zinc-950/60 p-3.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                <div>
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Location
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-zinc-200">
                    {details.location}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-zinc-800/90 bg-zinc-950/60 p-3.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                <div>
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Date {isLost ? 'Lost' : 'Found'}
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-zinc-200">
                    {formatDate(details.date)}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
              <span className="block text-xs font-medium uppercase tracking-wider text-zinc-500">
                Contact Information
              </span>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                    <User className="h-4 w-4 text-zinc-400" />
                    <span>{details.contactName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-zinc-300">
                    <Phone className="h-4 w-4 text-zinc-400" />
                    <span>{details.contactPhone}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                    copied
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-zinc-700 bg-zinc-800 text-zinc-100 hover:border-zinc-600 hover:bg-zinc-700'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Number</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="border-t border-zinc-800 pt-4">
              {pendingAction ? (
                <form
                  onSubmit={handleConfirmAction}
                  className={`space-y-3 rounded-2xl border p-4 ${
                    pendingAction === 'delete'
                      ? 'border-rose-500/30 bg-rose-950/15'
                      : 'border-zinc-700/80 bg-zinc-950/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-zinc-100">
                      <Lock
                        className={`h-4 w-4 shrink-0 ${
                          pendingAction === 'delete' ? 'text-rose-400' : 'text-indigo-400'
                        }`}
                      />
                      <span>
                        {pendingAction === 'delete'
                          ? 'Enter 4-digit PIN or Admin PIN to delete this post'
                          : isResolved
                            ? 'Enter 4-digit PIN or Admin PIN to reopen this item'
                            : 'Enter 4-digit PIN or Admin PIN to mark as resolved'}
                      </span>
                    </div>
                  </div>

                  {pinError && (
                    <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{pinError}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      autoFocus
                      disabled={resolving || deleting}
                      value={actionPin}
                      onChange={(e) => {
                        setActionPin(e.target.value);
                        if (pinError) setPinError('');
                      }}
                      placeholder="Enter 4-digit PIN or Admin PIN"
                      aria-label="Enter 4-digit PIN or Admin PIN"
                      className="w-full flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
                    />

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={resolving || deleting}
                        onClick={cancelPendingAction}
                        className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800 disabled:opacity-50"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={resolving || deleting}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-60 ${
                          pendingAction === 'delete'
                            ? 'bg-rose-600 hover:bg-rose-500'
                            : isResolved
                              ? 'bg-zinc-700 hover:bg-zinc-600'
                              : 'bg-sky-500 hover:bg-sky-400'
                        }`}
                      >
                        {resolving || deleting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : pendingAction === 'delete' ? (
                          <Trash2 className="h-3.5 w-3.5" />
                        ) : isResolved ? (
                          <RotateCcw className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {deleting
                            ? 'Deleting...'
                            : resolving
                              ? 'Updating...'
                              : pendingAction === 'delete'
                                ? 'Confirm Delete'
                                : isResolved
                                  ? 'Confirm Reopen'
                                  : 'Confirm Resolve'}
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={resolving || deleting}
                    onClick={() => startPendingAction('resolve')}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
                      isResolved
                        ? 'border border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                        : 'bg-sky-500 text-white shadow-lg shadow-sky-500/20 hover:bg-sky-400'
                    }`}
                  >
                    {isResolved ? (
                      <RotateCcw className="h-4 w-4" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    <span>{isResolved ? 'Reopen Item' : 'Mark as Resolved'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={resolving || deleting}
                    onClick={() => startPendingAction('delete')}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-400 transition-colors hover:border-rose-500/50 hover:bg-rose-500/20 disabled:opacity-60"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
