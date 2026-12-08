import {
  ALLOWED_IMAGE_MIME_TYPES as CONFIG_IMAGE_MIMES,
  VALIDATION_LIMITS,
} from '../constants/appConfig';

export const ALLOWED_IMAGE_MIME_TYPES = CONFIG_IMAGE_MIMES;
export const MAX_IMAGE_FILE_SIZE_BYTES = VALIDATION_LIMITS.maxImageFileSizeBytes;
export const MAX_UPLOADED_IMAGES = VALIDATION_LIMITS.maxUploadedImages;
export const MAX_TEXT_INPUT_LENGTH = VALIDATION_LIMITS.maxTextInputLength;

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
 * Strips `<script>`/`<style>` blocks, HTML tags, inline event attributes, and
 * dangerous URI schemes (`javascript:`, `vbscript:`, `data:text/html`) while
 * preserving English, Hinglish, Hindi (Devanagari), and Marathi Unicode text.
 */
export function stripUnsafeHtmlAndScripts(raw: string): string {
  return String(raw ?? '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/gi, '')
    .replace(/\bon[a-z]+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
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
 * Sanitizes unsafe HTML/script tags and enforces a maximum character length on user text inputs
 * before sending requests to Gemini.
 */
export function validateTextInputLength(
  text: string,
  maxLength: number = MAX_TEXT_INPUT_LENGTH,
  fieldLabel = 'Input',
  required = false
): ValidationResult<string> {
  const cleaned = stripUnsafeHtmlAndScripts(text);
  if (required && cleaned.length === 0) {
    return { ok: false, error: `${fieldLabel} cannot be empty.` };
  }
  if (cleaned.length > maxLength) {
    return {
      ok: false,
      error: `${fieldLabel} must be ${maxLength} characters or fewer (currently ${cleaned.length}).`,
    };
  }
  return { ok: true, value: cleaned };
}
