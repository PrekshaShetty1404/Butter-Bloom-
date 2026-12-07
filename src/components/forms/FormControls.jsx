import React, { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { validateImageFile } from '../../lib/validators';

export function FormField({ label, htmlFor, required, hint, error, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="block text-xs font-semibold tracking-wide text-brand-cocoa">
          {label}
          {required && <span className="ml-1 text-error">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-brand-muted">{hint}</p>}
      {error && <p className="text-xs font-medium text-error">{error}</p>}
    </div>
  );
}

const inputBase =
  'w-full rounded-lg border border-brand-border bg-white px-3.5 text-sm text-brand-ink placeholder:text-brand-muted/65 focus:border-brand-rose focus:outline-none disabled:bg-brand-ivory disabled:cursor-not-allowed';

export function TextInput({ className = '', ...props }) {
  return <input className={`min-h-[44px] py-2 ${inputBase} ${className}`} {...props} />;
}

export function TextArea({ rows = 4, className = '', ...props }) {
  return <textarea rows={rows} className={`py-2.5 ${inputBase} ${className}`} {...props} />;
}

export function SelectInput({ className = '', children, ...props }) {
  return (
    <select className={`min-h-[44px] py-2 ${inputBase} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function ToggleSwitch({ checked, onChange, label, description, disabled = false }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-brand-border bg-white px-4 py-3">
      <div>
        <span className="block text-sm font-medium text-brand-ink">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-brand-muted">{description}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-brand-deep-rose' : 'bg-brand-border'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </label>
  );
}

export function SingleImageUpload({
  imageUrl,
  onUpload,
  onRemove,
  uploading = false,
  allowSvg = false,
  label = 'Upload Image',
}) {
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file, { allowSvg });
    if (err) {
      setLocalError(err);
      e.target.value = '';
      return;
    }
    setLocalError('');
    await onUpload(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-4">
        {imageUrl ? (
          <div className="relative h-24 w-24 overflow-hidden rounded-xl border border-brand-border bg-white">
            <img src={imageUrl} alt="Uploaded preview" className="h-full w-full object-cover" />
            {onRemove && (
              <button
                type="button"
                aria-label="Remove image"
                onClick={onRemove}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-brand-ink/75 text-white hover:bg-error"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-dashed border-brand-border bg-brand-ivory/60 text-xs text-brand-muted">
            No image
          </div>
        )}
        <div>
          <input
            ref={inputRef}
            type="file"
            accept={allowSvg ? 'image/jpeg,image/png,image/webp,image/avif,image/svg+xml' : 'image/jpeg,image/png,image/webp,image/avif'}
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-cocoa hover:bg-brand-ivory disabled:opacity-50"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? 'Uploading...' : label}
          </button>
          <p className="mt-1.5 text-[11px] text-brand-muted">JPEG, PNG, WebP, AVIF up to 5 MB.</p>
        </div>
      </div>
      {localError && <p className="text-xs font-medium text-error">{localError}</p>}
    </div>
  );
}
