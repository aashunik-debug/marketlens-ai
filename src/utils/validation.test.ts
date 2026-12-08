import { describe, expect, it } from 'vitest';
import {
  MAX_IMAGE_FILE_SIZE_BYTES,
  MAX_TEXT_INPUT_LENGTH,
  MAX_UPLOADED_IMAGES,
  sanitizeCsvCell,
  stripUnsafeHtmlAndScripts,
  validateImageFile,
  validateNonNegativeNumber,
  validatePositiveBudget,
  validateTextInputLength,
} from './validation';

describe('validation.ts security sanitization & runtime input guards', () => {
  it('accepts valid PNG, JPEG, and WebP images within the 2 MB and 5-file cap', () => {
    expect(
      validateImageFile({ name: 'pour-over.png', type: 'image/png', size: 120_000 }, 0).ok
    ).toBe(true);
    expect(
      validateImageFile({ name: 'saree.jpg', type: 'image/jpeg', size: 800_000 }, 2).ok
    ).toBe(true);
    expect(
      validateImageFile({ name: 'gym.webp', type: 'image/webp', size: MAX_IMAGE_FILE_SIZE_BYTES }, 4).ok
    ).toBe(true);
  });

  it('rejects disallowed image MIME types such as SVG, PDF, and GIF', () => {
    expect(
      validateImageFile({ name: 'xss.svg', type: 'image/svg+xml', size: 2048 }, 0).ok
    ).toBe(false);
    expect(
      validateImageFile({ name: 'deck.pdf', type: 'application/pdf', size: 10240 }, 0).ok
    ).toBe(false);
    expect(
      validateImageFile({ name: 'anim.gif', type: 'image/gif', size: 5000 }, 0).ok
    ).toBe(false);
  });

  it('rejects oversized images (> 2 MB) and zero-byte or NaN-sized files', () => {
    const oversized = validateImageFile(
      { name: 'huge.png', type: 'image/png', size: MAX_IMAGE_FILE_SIZE_BYTES + 1 },
      0
    );
    expect(oversized.ok).toBe(false);
    expect(oversized.error).toContain('2 MB');

    expect(
      validateImageFile({ name: 'empty.jpg', type: 'image/jpeg', size: 0 }, 0).ok
    ).toBe(false);
    expect(
      validateImageFile({ name: 'bad.jpg', type: 'image/jpeg', size: Number.NaN }, 0).ok
    ).toBe(false);
  });

  it('enforces the 5-image cap and rejects invalid negative existing counts', () => {
    const atCap = validateImageFile(
      { name: 'sixth.webp', type: 'image/webp', size: 50_000 },
      MAX_UPLOADED_IMAGES
    );
    expect(atCap.ok).toBe(false);
    expect(atCap.error).toContain(`${MAX_UPLOADED_IMAGES}`);

    expect(
      validateImageFile({ name: 'ok.png', type: 'image/png', size: 1000 }, -1).ok
    ).toBe(false);
  });

  it('validates positive budgets and rejects zero, negative, NaN, Infinity, and text strings', () => {
    expect(validatePositiveBudget(-1000).ok).toBe(false);
    expect(validatePositiveBudget(0).ok).toBe(false);
    expect(validatePositiveBudget(Number.NaN).ok).toBe(false);
    expect(validatePositiveBudget(Number.POSITIVE_INFINITY).ok).toBe(false);
    expect(validatePositiveBudget('not-a-number').ok).toBe(false);
    expect(validatePositiveBudget('   ').ok).toBe(false);
    expect(validatePositiveBudget('₹ 12,500')).toEqual({ ok: true, value: 12500 });
    expect(validatePositiveBudget(8000.4)).toEqual({ ok: true, value: 8000 });
  });

  it('validates non-negative campaign metrics with optional upper bounds', () => {
    expect(validateNonNegativeNumber(0, 'Spend')).toEqual({ ok: true, value: 0 });
    expect(validateNonNegativeNumber('64.5%', '3-Sec Retention %', 100)).toEqual({
      ok: true,
      value: 64.5,
    });
    expect(validateNonNegativeNumber(-1, 'Spend').ok).toBe(false);
    expect(validateNonNegativeNumber(Number.NaN, 'Spend').ok).toBe(false);
    expect(validateNonNegativeNumber(Number.POSITIVE_INFINITY, 'Spend').ok).toBe(false);
    expect(validateNonNegativeNumber(101, '3-Sec Retention %', 100).ok).toBe(false);
  });

  it('enforces maximum text length and required non-empty validation', () => {
    const oversized = 'a'.repeat(MAX_TEXT_INPUT_LENGTH + 1);
    const tooLong = validateTextInputLength(
      oversized,
      MAX_TEXT_INPUT_LENGTH,
      'Campaign topic',
      true
    );
    expect(tooLong.ok).toBe(false);
    expect(tooLong.error).toContain(`${MAX_TEXT_INPUT_LENGTH}`);

    expect(validateTextInputLength('   ', MAX_TEXT_INPUT_LENGTH, 'Topic', true).ok).toBe(false);
    expect(validateTextInputLength('', MAX_TEXT_INPUT_LENGTH, 'Optional', false).ok).toBe(true);
  });

  it('preserves Hindi (Devanagari) and Marathi Unicode text intact during validation', () => {
    const hindiOffer = 'पुणे स्पेशल: ₹149 मॉनसून पोर-ओवर कॉफी + फ्री कुकी शाम 6 बजे तक!';
    const marathiOffer = 'कोरेगाव पार्क खास ऑफर: ताजी कॉफी आणि मोफत कुकी आजच अनुभवा.';
    expect(validateTextInputLength(hindiOffer, 500, 'Offer', true)).toEqual({
      ok: true,
      value: hindiOffer,
    });
    expect(validateTextInputLength(marathiOffer, 500, 'Offer', true)).toEqual({
      ok: true,
      value: marathiOffer,
    });
  });

  it('strips XSS script tags, HTML tags, javascript URIs, and event handlers safely', () => {
    const xssPayload =
      '<script>alert("xss")</script><b>Monsoon Offer</b> <img src=x onerror="steal()"> javascript:void(0)';
    const cleaned = stripUnsafeHtmlAndScripts(xssPayload);
    expect(cleaned).not.toContain('<script');
    expect(cleaned).not.toContain('alert');
    expect(cleaned).not.toContain('<img');
    expect(cleaned).not.toContain('javascript:');
    expect(cleaned).toContain('Monsoon Offer');

    const onlyScript = validateTextInputLength(
      '<script>evil()</script>',
      500,
      'Topic',
      true
    );
    expect(onlyScript.ok).toBe(false);
  });

  it('neutralizes spreadsheet formula-injection prefixes (=, +, -, @, tab, CR) on CSV cells', () => {
    expect(sanitizeCsvCell('=CMD("calc")')).toBe('CMD("calc")');
    expect(sanitizeCsvCell('+2026-07-01')).toBe('2026-07-01');
    expect(sanitizeCsvCell('-SUM(A1:A5)')).toBe('SUM(A1:A5)');
    expect(sanitizeCsvCell('@Hook A')).toBe('Hook A');
    expect(sanitizeCsvCell('\t=HYPERLINK("http://evil")')).toBe('HYPERLINK("http://evil")');
  });
});
