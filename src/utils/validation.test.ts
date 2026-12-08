import { describe, expect, it } from 'vitest';
import { parseCampaignCsv, validateManualCampaignRow } from './analytics';
import {
  MAX_IMAGE_FILE_SIZE_BYTES,
  MAX_TEXT_INPUT_LENGTH,
  MAX_UPLOADED_IMAGES,
  sanitizeCsvCell,
  validateImageFile,
  validateNonNegativeNumber,
  validatePositiveBudget,
  validateTextInputLength,
} from './validation';

describe('validation.ts security & runtime input guards', () => {
  it('rejects negative spend, zero/negative budgets, NaN, Infinity, and non-numeric strings', () => {
    expect(validatePositiveBudget(-1000).ok).toBe(false);
    expect(validatePositiveBudget(0).ok).toBe(false);
    expect(validatePositiveBudget(Number.NaN).ok).toBe(false);
    expect(validatePositiveBudget(Number.POSITIVE_INFINITY).ok).toBe(false);
    expect(validatePositiveBudget('abc').ok).toBe(false);
    expect(validatePositiveBudget('12000')).toEqual({ ok: true, value: 12000 });

    expect(validateNonNegativeNumber(-50, 'Spend').ok).toBe(false);
    expect(validateNonNegativeNumber('NaN', 'Spend').ok).toBe(false);
    expect(validateNonNegativeNumber(105, '3-Sec Retention %', 100).ok).toBe(false);
    expect(validateNonNegativeNumber('64.5', '3-Sec Retention %', 100)).toEqual({
      ok: true,
      value: 64.5,
    });
  });

  it('rejects malformed CSVs, missing headers, and negative numeric rows while stripping formula prefixes', () => {
    const missingHeadersCsv = 'Date,Hook Variant,Spend\n2026-07-01,Hook A,1200';
    const missingResult = parseCampaignCsv(missingHeadersCsv);
    expect(missingResult.ok).toBe(false);
    expect(missingResult.errors[0]).toContain('Missing required CSV header');

    const negativeSpendCsv = [
      'Date,Hook Variant,Spend,Impressions,3-Sec Retention %,Reel Link Clicks,WhatsApp Leads,Completed Orders,Revenue',
      '2026-07-01,Hook A,-500,10000,62,600,60,20,4000',
    ].join('\n');
    const negResult = parseCampaignCsv(negativeSpendCsv);
    expect(negResult.ok).toBe(false);
    expect(negResult.errors[0]).toContain('cannot be negative');

    expect(sanitizeCsvCell('=CMD("calc")')).toBe('CMD("calc")');
    expect(sanitizeCsvCell('+2026-07-01')).toBe('2026-07-01');
    expect(sanitizeCsvCell('@Hook A')).toBe('Hook A');

    const formulaCsv = [
      'Date,Hook Variant,Spend,Impressions,3-Sec Retention %,Reel Link Clicks,WhatsApp Leads,Completed Orders,Revenue',
      '=2026-07-02,@Hook A,1500,12000,65,800,85,28,7200',
    ].join('\n');
    const sanitizedResult = parseCampaignCsv(formulaCsv);
    expect(sanitizedResult.ok).toBe(true);
    expect(sanitizedResult.rows[0].date).toBe('2026-07-02');
    expect(sanitizedResult.rows[0].hookVariant).toBe('Hook A');

    const badManual = validateManualCampaignRow({
      date: '2026-07-03',
      hookVariant: 'Hook A',
      spend: '-100',
      impressions: '5000',
      retention3sPct: '55',
      clicks: '300',
      leads: '30',
      orders: '10',
      revenue: '2500',
    });
    expect(badManual.ok).toBe(false);
  });

  it('rejects wrong-MIME, oversized (>2MB), and over-limit (>5) product images', () => {
    expect(
      validateImageFile({ name: 'script.svg', type: 'image/svg+xml', size: 1024 }, 0).ok
    ).toBe(false);
    expect(
      validateImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 1024 }, 0).ok
    ).toBe(false);
    expect(
      validateImageFile(
        {
          name: 'huge.png',
          type: 'image/png',
          size: MAX_IMAGE_FILE_SIZE_BYTES + 1,
        },
        0
      ).ok
    ).toBe(false);
    expect(
      validateImageFile(
        { name: 'sixth.webp', type: 'image/webp', size: 100_000 },
        MAX_UPLOADED_IMAGES
      ).ok
    ).toBe(false);
    expect(
      validateImageFile({ name: 'latte.jpg', type: 'image/jpeg', size: 250_000 }, 2).ok
    ).toBe(true);
  });

  it('enforces maximum text input length before Gemini API calls', () => {
    const oversized = 'a'.repeat(MAX_TEXT_INPUT_LENGTH + 1);
    const fail = validateTextInputLength(oversized, MAX_TEXT_INPUT_LENGTH, 'Campaign topic', true);
    expect(fail.ok).toBe(false);
    expect(fail.error).toContain(`${MAX_TEXT_INPUT_LENGTH}`);

    const empty = validateTextInputLength('   ', MAX_TEXT_INPUT_LENGTH, 'Campaign topic', true);
    expect(empty.ok).toBe(false);

    const valid = validateTextInputLength(
      'Monsoon Pour-Over Tasting Flight + Free Cookie till 6 PM',
      MAX_TEXT_INPUT_LENGTH,
      'Campaign topic',
      true
    );
    expect(valid.ok).toBe(true);
  });
});
