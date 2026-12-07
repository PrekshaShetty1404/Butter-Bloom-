import React from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, Loader2, Search, X } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-brand-deep-rose text-brand-warm-white hover:bg-[#914E57] border border-transparent shadow-xs',
    secondary:
      'bg-brand-warm-white text-brand-cocoa border border-brand-border hover:bg-brand-ivory',
    soft:
      'bg-pink-pale text-brand-deep-rose border border-pink-soft hover:bg-pink-soft/70',
    danger:
      'bg-error text-white border border-transparent hover:bg-[#893035]',
    ghost:
      'bg-transparent text-brand-muted hover:bg-brand-ivory hover:text-brand-ink border border-transparent',
  };

  const sizes = {
    sm: 'min-h-[36px] px-3 py-1.5 text-xs',
    md: 'min-h-[44px] px-4 py-2 text-sm',
    lg: 'min-h-[48px] px-6 py-2.5 text-sm',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'bg-brand-ivory text-brand-cocoa border-brand-border',
    blush: 'bg-pink-pale text-brand-deep-rose border-pink-soft',
    success: 'bg-[#47745B]/12 text-[#355A45] border-[#47745B]/25',
    warning: 'bg-[#9A641F]/12 text-[#7D4F15] border-[#9A641F]/25',
    error: 'bg-[#A33D42]/12 text-[#852E32] border-[#A33D42]/25',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${tones[tone] || tones.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

export function Card({ children, className = '', padding = 'p-5 sm:p-6' }) {
  return (
    <div
      className={`rounded-xl border border-brand-border bg-brand-warm-white ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-deep-rose">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-brand-cocoa sm:text-4xl">
          {title}
        </h1>
        {description && <p className="mt-1 text-sm text-brand-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-brand-muted">
      <Loader2 className="h-7 w-7 animate-spin text-brand-deep-rose" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function ErrorBanner({ error, onRetry }) {
  if (!error) return null;
  const msg = typeof error === 'string' ? error : error.message || 'An unexpected error occurred.';
  return (
    <div
      role="alert"
      className="mb-4 flex flex-col gap-3 rounded-xl border border-error/30 bg-[#FDF3F3] p-4 text-sm text-[#7D262B] sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-error" />
        <div>
          <p className="font-semibold">Unable to complete operation</p>
          <p className="mt-0.5 text-xs leading-relaxed opacity-90">{msg}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-pink-pale text-brand-deep-rose">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h2 className="font-display text-2xl font-semibold text-brand-cocoa">{title}</h2>
      {description && <p className="mt-1.5 max-w-md text-sm text-brand-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-2xl' }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/40 p-3 sm:p-5 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-warm-white shadow-xl ${maxWidth}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-brand-border px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-brand-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-brand-muted hover:bg-brand-ivory hover:text-brand-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  tone = 'danger',
  loading = false,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <p className="text-sm leading-relaxed text-brand-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

export function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  children,
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-warm-white p-3.5 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative min-w-[220px] flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
        <input
          type="search"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="h-11 w-full rounded-lg border border-brand-border bg-white pl-9 pr-3 text-sm text-brand-ink placeholder:text-brand-muted/70 focus:border-brand-rose focus:outline-none"
        />
      </div>
      {children}
    </div>
  );
}

export function Pagination({ page, pageSize, total, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;

  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-brand-border pt-4 text-xs text-brand-muted sm:flex-row">
      <span>
        Showing {Math.min((page - 1) * pageSize + 1, total)}–{Math.min(page * pageSize, total)} of{' '}
        {total} records
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </Button>
        <span className="px-2 font-medium text-brand-cocoa">
          Page {page} of {totalPages}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
