export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export const MAX_IMAGE_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_UPLOADED_IMAGES = 5;
export const MAX_TEXT_INPUT_LENGTH = 500;

export interface ValidationResult<T = void> {
  ok: boolean;
  value?: T;
  error?: string;
}

export interface FileLike {
  name: string;
  type: string;
  size: number;
}

/**
 * Validates a single uploaded product image for MIME type, size limit, and total slot count.
 */
export function validateImageFile(
  file: FileLike,
  existingCount = 0
): ValidationResult {
  if (!Number.isInteger(existingCount) || existingCount < 0) {
    return { ok: false, error: 'Invalid existing image count.' };
  }
  if (existingCount >= MAX_UPLOADED_IMAGES) {
    return {
      ok: false,
      error: `Maximum ${MAX_UPLOADED_IMAGES} product images allowed. Remove one to add another.`,
    };
  }
  const mime = (file.type || '').toLowerCase().trim();
  const isAllowed = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime);
  if (!isAllowed) {
    return {
      ok: false,
      error: `"${file.name}" must be a PNG, JPEG, or WebP image.`,
    };
  }
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return {
      ok: false,
      error: `"${file.name}" appears to be empty or unreadable.`,
    };
  }
  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return {
      ok: false,
      error: `"${file.name}" exceeds the 2 MB per-file size limit.`,
    };
  }
  return { ok: true };
}

/**
 * Validates a positive budget amount (> 0), rejecting negatives, zero, NaN, Infinity, and non-numeric strings.
 */
export function validatePositiveBudget(
  raw: unknown,
  fieldLabel = 'Monthly budget'
): ValidationResult<number> {
  if (typeof raw === 'string') {
    const cleaned = raw.replace(/[₹,\s]/g, '').trim();
    if (!cleaned) {
      return { ok: false, error: `${fieldLabel} is required and must be greater than ₹0.` };
    }
    const parsed = Number(cleaned);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return {
        ok: false,
        error: `${fieldLabel} must be a positive number greater than ₹0.`,
      };
    }
    return { ok: true, value: Math.round(parsed) };
  }

  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0) {
      return {
        ok: false,
        error: `${fieldLabel} must be a positive number greater than ₹0.`,
      };
    }
    return { ok: true, value: Math.round(raw) };
  }

  return {
    ok: false,
    error: `${fieldLabel} must be a valid positive number.`,
  };
}

/**
 * Validates a non-negative campaign metric (>= 0), rejecting negative numbers, NaN, Infinity, and non-numeric strings.
 */
export function validateNonNegativeNumber(
  raw: unknown,
  fieldLabel = 'Value',
  maxValue?: number
): ValidationResult<number> {
  let num: number;

  if (typeof raw === 'number') {
    num = raw;
  } else if (typeof raw === 'string') {
    const cleaned = raw.replace(/[₹,%\s]/g, '').trim();
    if (!cleaned) {
      return { ok: false, error: `${fieldLabel} is required.` };
    }
    num = Number(cleaned);
  } else {
    return { ok: false, error: `${fieldLabel} must be a valid number.` };
  }

  if (!Number.isFinite(num)) {
    return { ok: false, error: `${fieldLabel} must be a finite number.` };
  }
  if (num < 0) {
    return { ok: false, error: `${fieldLabel} cannot be negative.` };
  }
  if (typeof maxValue === 'number' && num > maxValue) {
    return { ok: false, error: `${fieldLabel} cannot exceed ${maxValue}.` };
  }

  return { ok: true, value: num };
}

/**
 * Neutralizes spreadsheet formula-injection prefixes (=, +, -, @, tab, CR) on CSV text fields.
 */
export function sanitizeCsvCell(raw: string): string {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return '';
  return trimmed.replace(/^[\t\r\n]*[=+\-@]+/, '').trim();
}

/**
 * Enforces a maximum character length on user text inputs before sending requests to Gemini.
 */
export function validateTextInputLength(
  text: string,
  maxLength = MAX_TEXT_INPUT_LENGTH,
  fieldLabel = 'Input',
  required = false
): ValidationResult<string> {
  const trimmed = String(text ?? '').trim();
  if (required && trimmed.length === 0) {
    return { ok: false, error: `${fieldLabel} cannot be empty.` };
  }
  if (trimmed.length > maxLength) {
    return {
      ok: false,
      error: `${fieldLabel} must be ${maxLength} characters or fewer (currently ${trimmed.length}).`,
    };
  }
  return { ok: true, value: trimmed };
}
