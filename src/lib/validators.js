const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB matching database_setup.sql bucket limit

export function validateImageFile(file, { allowSvg = false } = {}) {
  if (!file) return 'No file selected.';
  const allowed = new Set(ALLOWED_IMAGE_TYPES);
  if (allowSvg) allowed.add('image/svg+xml');
  if (!allowed.has(file.type)) {
    return `Unsupported file type (${file.type || 'unknown'}). Allowed: JPEG, PNG, WebP, AVIF${allowSvg ? ', SVG' : ''}.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `File "${file.name}" exceeds the 5 MB upload limit.`;
  }
  return null;
}

export function validateNonNegativeNumber(value, label = 'Value') {
  if (value === '' || value === null || value === undefined) return `${label} is required.`;
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) return `${label} must be 0 or greater.`;
  return null;
}

export function validateEmail(email) {
  if (!email) return null;
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
  return ok ? null : 'Please enter a valid email address.';
}

export function validateRequired(value, label) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return `${label} is required.`;
  }
  return null;
}
