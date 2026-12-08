import { describe, expect, it } from 'vitest';
import {
  REEL_HEIGHT,
  REEL_WIDTH,
  SAFE_MARGIN_X,
  clampReelDuration,
  computeSmartFitLayout,
  wrapCaptionLinesPure,
} from './videoRenderer';

describe('videoRenderer.ts pure 9:16 Smart Fit geometry, safe-margin wrapping & duration math', () => {
  it('uses proportional cover framing for portrait images in Auto Smart Fit without stretching', () => {
    const natW = 1080;
    const natH = 1920;
    const layout = computeSmartFitLayout(natW, natH, REEL_WIDTH, REEL_HEIGHT, 'auto', 0.5);

    expect(layout.strategy).toBe('cover');
    expect(layout.foreground).toBeNull();
    const drawnRatio = layout.backdrop.width / layout.backdrop.height;
    expect(drawnRatio).toBeCloseTo(natW / natH, 5);
    expect(layout.backdrop.width).toBeGreaterThanOrEqual(REEL_WIDTH);
    expect(layout.backdrop.height).toBeGreaterThanOrEqual(REEL_HEIGHT);
  });

  it('uses proportional cover framing for square 1:1 images in Auto Smart Fit without distortion', () => {
    const natW = 1000;
    const natH = 1000;
    const layout = computeSmartFitLayout(natW, natH, REEL_WIDTH, REEL_HEIGHT, 'auto', 0);

    expect(layout.strategy).toBe('cover');
    expect(layout.foreground).toBeNull();
    const drawnRatio = layout.backdrop.width / layout.backdrop.height;
    expect(drawnRatio).toBeCloseTo(1, 5);
  });

  it('switches landscape 16:9 images to Fit + Blur in Auto Smart Fit keeping uncropped foreground centered', () => {
    const natW = 1920;
    const natH = 1080;
    const layout = computeSmartFitLayout(natW, natH, REEL_WIDTH, REEL_HEIGHT, 'auto', 0.25);

    expect(layout.strategy).toBe('fit-blur');
    expect(layout.foreground).not.toBeNull();

    const fg = layout.foreground!;
    expect(fg.width / fg.height).toBeCloseTo(natW / natH, 5);
    expect(fg.width).toBeLessThanOrEqual(REEL_WIDTH - 48);
    expect(fg.x).toBeCloseTo((REEL_WIDTH - fg.width) / 2, 2);
    expect(fg.y).toBeGreaterThanOrEqual(122);

    // Backdrop must also remain strictly proportional
    expect(layout.backdrop.width / layout.backdrop.height).toBeCloseTo(natW / natH, 5);
  });

  it('honors explicit Fill Frame and Fit + Blur framing overrides while preserving natural aspect ratio', () => {
    // Force Fill Frame on landscape 16:9
    const forcedFill = computeSmartFitLayout(1600, 900, REEL_WIDTH, REEL_HEIGHT, 'fill', 1);
    expect(forcedFill.strategy).toBe('cover');
    expect(forcedFill.backdrop.width / forcedFill.backdrop.height).toBeCloseTo(1600 / 900, 5);

    // Force Fit + Blur on portrait 3:4
    const forcedBlur = computeSmartFitLayout(900, 1200, REEL_WIDTH, REEL_HEIGHT, 'fit-blur', 0);
    expect(forcedBlur.strategy).toBe('fit-blur');
    expect(forcedBlur.foreground).not.toBeNull();
    expect(
      forcedBlur.foreground!.width / forcedBlur.foreground!.height
    ).toBeCloseTo(900 / 1200, 5);
  });

  it('wraps caption text cleanly within 9:16 48px safe margins and truncates overflow with ellipsis', () => {
    const safeInnerWidth = REEL_WIDTH - SAFE_MARGIN_X * 2 - 40; // 404px
    const monoMeasure = (str: string) => str.length * 10; // 10px per char

    const normal = wrapCaptionLinesPure(
      'Why 90% of Pune cafes burn their morning espresso beans before 9 AM',
      safeInnerWidth,
      monoMeasure,
      4
    );
    expect(normal.truncated).toBe(false);
    expect(normal.lines.length).toBeGreaterThanOrEqual(2);
    for (const line of normal.lines) {
      expect(monoMeasure(line)).toBeLessThanOrEqual(safeInnerWidth);
    }

    // Long unbroken word + multi-line overflow should clamp cleanly with ellipsis
    const overflow = wrapCaptionLinesPure(
      'SuperLongUnbrokenNeighborhoodCampaignHashtagThatExceedsTheSafeCanvasWidth ' +
        'followed by many extra words that force truncation beyond two lines cleanly',
      200,
      monoMeasure,
      2
    );
    expect(overflow.lines).toHaveLength(2);
    expect(overflow.truncated).toBe(true);
    expect(overflow.lines[1].endsWith('…')).toBe(true);
    for (const line of overflow.lines) {
      expect(monoMeasure(line)).toBeLessThanOrEqual(200);
    }
  });

  it('clamps reel duration safely for invalid, too-short, and excessive inputs', () => {
    expect(clampReelDuration(15)).toBe(15);
    expect(clampReelDuration(30)).toBe(30);
    expect(clampReelDuration(2)).toBe(5);
    expect(clampReelDuration(120)).toBe(60);
    expect(clampReelDuration(0)).toBe(15);
    expect(clampReelDuration(-10)).toBe(15);
    expect(clampReelDuration(Number.NaN)).toBe(15);
    expect(clampReelDuration(Number.POSITIVE_INFINITY)).toBe(15);
  });
});
