import type {
  BrandDNA,
  BusinessProfile,
  ImageFramingMode,
  RenderedVideoArtifact,
  UgcScene,
  VisualTheme,
} from '../types';
import { REEL_SPEC } from '../constants/appConfig';
import { normalizeHex } from './analytics';

export const REEL_WIDTH = REEL_SPEC.width;
export const REEL_HEIGHT = REEL_SPEC.height;
export const REEL_FPS = REEL_SPEC.fps;
export const SAFE_MARGIN_X = REEL_SPEC.safeMarginX;

export interface ReelRenderConfig {
  profile: BusinessProfile;
  brandDNA: BrandDNA | null;
  hookText: string;
  hookType: string;
  scenes: UgcScene[];
  visualTheme: VisualTheme;
  framingMode: ImageFramingMode;
  durationSec: number;
  variantLabel?: string;
}

export interface SmartFitBox {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

export interface SmartFitLayoutResult {
  strategy: 'cover' | 'fit-blur';
  naturalRatio: number;
  backdrop: {
    x: number;
    y: number;
    width: number;
    height: number;
    zoom: number;
  };
  foreground: SmartFitBox | null;
}

/**
 * Clamps a reel duration in seconds to safe rendering boundaries (5s–60s),
 * defaulting cleanly to 15s when given NaN, Infinity, or non-positive values.
 */
export function clampReelDuration(durationSec: number): number {
  if (!Number.isFinite(durationSec) || durationSec <= 0) {
    return 15;
  }
  return Math.max(
    REEL_SPEC.minDurationSec,
    Math.min(REEL_SPEC.maxDurationSec, Math.round(durationSec))
  );
}

/**
 * Pure proportional cover-box geometry calculator guaranteeing the drawn
 * width/height ratio strictly matches `naturalWidth / naturalHeight`.
 */
export function computeProportionalCoverRect(
  naturalWidth: number,
  naturalHeight: number,
  canvasW: number,
  canvasH: number,
  zoom: number,
  panXOffset = 0,
  panYOffset = 0
): { x: number; y: number; width: number; height: number } {
  const natW = Math.max(1, naturalWidth);
  const natH = Math.max(1, naturalHeight);
  const imgRatio = natW / natH;
  const canvasRatio = canvasW / canvasH;

  let drawW = canvasW;
  let drawH = canvasH;
  if (imgRatio > canvasRatio) {
    drawH = canvasH;
    drawW = canvasH * imgRatio;
  } else {
    drawW = canvasW;
    drawH = canvasW / imgRatio;
  }

  const scaledW = drawW * zoom;
  const scaledH = drawH * zoom;
  return {
    x: (canvasW - scaledW) / 2 + panXOffset,
    y: (canvasH - scaledH) / 2 + panYOffset,
    width: scaledW,
    height: scaledH,
  };
}

/**
 * Pure 9:16 Smart Fit layout calculator shared identically across live Canvas preview,
 * MediaRecorder WebM export, and deterministic Node unit tests.
 * Never distorts an image's natural aspect ratio regardless of landscape, portrait, or square input.
 */
export function computeSmartFitLayout(
  naturalWidth: number,
  naturalHeight: number,
  canvasW: number,
  canvasH: number,
  mode: ImageFramingMode,
  zoomProgress: number
): SmartFitLayoutResult {
  const natW = Math.max(1, naturalWidth);
  const natH = Math.max(1, naturalHeight);
  const naturalRatio = natW / natH;
  const clampedZoomProgress = Math.min(1, Math.max(0, zoomProgress));

  const shouldUseFitBlur =
    mode === 'fit-blur' || (mode === 'auto' && naturalRatio > 1.05);

  if (!shouldUseFitBlur) {
    const zoom = 1.02 + clampedZoomProgress * 0.09;
    const panX = (clampedZoomProgress - 0.5) * 18;
    const panY = (clampedZoomProgress - 0.5) * 14;
    const coverRect = computeProportionalCoverRect(
      natW,
      natH,
      canvasW,
      canvasH,
      zoom,
      panX,
      panY
    );
    return {
      strategy: 'cover',
      naturalRatio,
      backdrop: { ...coverRect, zoom },
      foreground: null,
    };
  }

  const backdropRect = computeProportionalCoverRect(
    natW,
    natH,
    canvasW,
    canvasH,
    1.14,
    0,
    0
  );

  const sidePad = 24;
  const maxBoxW = Math.max(1, canvasW - sidePad * 2);
  const maxBoxH = Math.max(1, canvasH * 0.54);
  const containScale = Math.min(maxBoxW / natW, maxBoxH / natH);
  const gentleZoom = 1 + clampedZoomProgress * 0.03;

  const fgW = Math.min(maxBoxW, natW * containScale * gentleZoom);
  const fgH = (fgW / natW) * natH;
  const fgX = (canvasW - fgW) / 2;
  const fgY = Math.max(122, canvasH * 0.45 - fgH / 2);

  return {
    strategy: 'fit-blur',
    naturalRatio,
    backdrop: { ...backdropRect, zoom: 1.14 },
    foreground: {
      x: fgX,
      y: fgY,
      width: fgW,
      height: fgH,
      radius: 18,
    },
  };
}

/**
 * Pure line-wrapping engine enforcing strict maximum width (e.g. 9:16 48px safe margins),
 * breaking oversized unbroken words cleanly, and clamping to `maxLines` with an ellipsis.
 */
export function wrapCaptionLinesPure(
  text: string,
  maxWidth: number,
  measureWidth: (sample: string) => number,
  maxLines = 4
): { lines: string[]; truncated: boolean } {
  const safeMaxW = Math.max(1, maxWidth);
  const safeMaxLines = Math.max(1, Math.floor(maxLines));
  const rawWords = (text || '').trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return { lines: [], truncated: false };

  const tokens: string[] = [];
  for (const word of rawWords) {
    if (measureWidth(word) <= safeMaxW) {
      tokens.push(word);
    } else {
      let currentChunk = '';
      for (const ch of word) {
        if (currentChunk && measureWidth(currentChunk + ch) > safeMaxW) {
          tokens.push(currentChunk);
          currentChunk = ch;
        } else {
          currentChunk += ch;
        }
      }
      if (currentChunk) tokens.push(currentChunk);
    }
  }

  const lines: string[] = [];
  let current = tokens[0];

  for (let i = 1; i < tokens.length; i++) {
    const candidate = `${current} ${tokens[i]}`;
    if (measureWidth(candidate) <= safeMaxW) {
      current = candidate;
    } else {
      lines.push(current);
      current = tokens[i];
      if (lines.length >= safeMaxLines - 1) {
        const rest = [current, ...tokens.slice(i + 1)].join(' ');
        if (measureWidth(rest) <= safeMaxW) {
          lines.push(rest);
          return { lines, truncated: false };
        }
        let trimmed = rest;
        while (trimmed.length > 2 && measureWidth(`${trimmed}…`) > safeMaxW) {
          trimmed = trimmed.slice(0, -1).trimEnd();
        }
        lines.push(`${trimmed}…`);
        return { lines, truncated: true };
      }
    }
  }
  lines.push(current);
  return { lines, truncated: false };
}

/**
 * Detects the best supported browser WebM MediaRecorder MIME codec (`vp9` → `vp8` → `webm`).
 */
export function detectSupportedWebMMimeType(): string | null {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return null;
  }
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  for (const mime of candidates) {
    if (
      typeof MediaRecorder.isTypeSupported === 'function' &&
      MediaRecorder.isTypeSupported(mime)
    ) {
      return mime;
    }
  }
  return null;
}

/**
 * Preloads an array of product image Data URLs into `HTMLImageElement` instances for Canvas drawing.
 */
export async function preloadReelImages(
  dataUrls: string[]
): Promise<Array<HTMLImageElement | null>> {
  if (!dataUrls.length) return [];
  const tasks = dataUrls.map(
    (src) =>
      new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      })
  );
  return Promise.all(tasks);
}

function getPaletteColors(brandDNA: BrandDNA | null): [string, string, string] {
  const palette = brandDNA?.colorPalette ?? [];
  return [
    normalizeHex(palette[0]?.hex, '#4F46E5'),
    normalizeHex(palette[1]?.hex, '#10B981'),
    normalizeHex(palette[2]?.hex, '#F59E0B'),
  ];
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapLinesStrict(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): { lines: string[]; truncated: boolean } {
  return wrapCaptionLinesPure(
    text,
    maxWidth,
    (sample) => ctx.measureText(sample).width,
    maxLines
  );
}

function fitWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startFontSize: number,
  minFontSize: number,
  fontWeight: number,
  maxLines: number,
  fontFamily = 'Inter, system-ui, sans-serif'
): { fontSize: number; lineHeight: number; lines: string[] } {
  for (let size = startFontSize; size >= minFontSize; size -= 2) {
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    const result = wrapLinesStrict(ctx, text, maxWidth, maxLines);
    if (!result.truncated) {
      return {
        fontSize: size,
        lineHeight: Math.round(size * 1.32),
        lines: result.lines,
      };
    }
  }
  ctx.font = `${fontWeight} ${minFontSize}px ${fontFamily}`;
  const fallbackResult = wrapLinesStrict(ctx, text, maxWidth, maxLines);
  return {
    fontSize: minFontSize,
    lineHeight: Math.round(minFontSize * 1.32),
    lines: fallbackResult.lines,
  };
}

function fitSingleLineText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  const clean = (text || '').trim();
  if (ctx.measureText(clean).width <= maxWidth) return clean;
  let trimmed = clean;
  while (trimmed.length > 2 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1).trimEnd();
  }
  return `${trimmed}…`;
}

/**
 * Shared 9:16 aspect-ratio-preserving image drawer used identically by BOTH
 * the live preview canvas and the MediaRecorder export pipeline (Variant A & B).
 */
export function drawImageIn9x16(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  mode: ImageFramingMode,
  zoomProgress: number
) {
  const natW = Math.max(1, img.naturalWidth);
  const natH = Math.max(1, img.naturalHeight);
  const layout = computeSmartFitLayout(
    natW,
    natH,
    canvasW,
    canvasH,
    mode,
    zoomProgress
  );

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (layout.strategy === 'cover' || !layout.foreground) {
    const { x, y, width, height } = layout.backdrop;
    ctx.save();
    ctx.drawImage(img, 0, 0, natW, natH, x, y, width, height);
    ctx.restore();
    return;
  }

  // Fit + Blur (or Landscape/Wide in Auto Smart Fit):
  // 1) Full-bleed blurred + dimmed cover backdrop
  const { x: bgX, y: bgY, width: bgW, height: bgH } = layout.backdrop;
  ctx.save();
  ctx.filter = 'blur(24px) brightness(0.55)';
  ctx.drawImage(img, 0, 0, natW, natH, bgX, bgY, bgW, bgH);
  ctx.filter = 'none';
  ctx.restore();

  // 2) Full uncropped foreground image centered with 24px side padding, subtle rounded corners, and soft drop shadow
  const { x: fgX, y: fgY, width: fgW, height: fgH, radius } = layout.foreground;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.48)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 12;
  roundRectPath(ctx, fgX, fgY, fgW, fgH, radius);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, fgX, fgY, fgW, fgH, radius);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, natW, natH, fgX, fgY, fgW, fgH);
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, fgX, fgY, fgW, fgH, radius);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawBrandedFallbackBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: [string, string, string],
  sceneIndex: number,
  progressInScene: number,
  profile: BusinessProfile
) {
  const [c1, c2, c3] = colors;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  if (sceneIndex % 2 === 0) {
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(0.55, c1);
    grad.addColorStop(1, '#0F172A');
  } else {
    grad.addColorStop(0, c1);
    grad.addColorStop(0.6, '#1E293B');
    grad.addColorStop(1, c2);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const drift = Math.sin(progressInScene * Math.PI) * 28;
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = c2;
  ctx.beginPath();
  ctx.arc(w * 0.82 - drift, h * 0.25 + drift * 0.5, 150, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = c3;
  ctx.beginPath();
  ctx.arc(w * 0.18 + drift, h * 0.62 - drift * 0.4, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const scale = 1 + progressInScene * 0.03;
  ctx.save();
  ctx.translate(w / 2, h * 0.41);
  ctx.scale(scale, scale);

  const cardW = w - SAFE_MARGIN_X * 2;
  const cardH = 248;
  roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const fittedName = fitWrappedText(ctx, profile.businessName, cardW - 48, 26, 18, 700, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = `700 ${fittedName.fontSize}px Inter, system-ui, sans-serif`;
  fittedName.lines.forEach((line, i) => {
    ctx.fillText(line, 0, -28 + i * fittedName.lineHeight);
  });

  ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.font = '500 16px Inter, system-ui, sans-serif';
  ctx.fillText(
    fitSingleLineText(ctx, profile.category || 'Local Brand', cardW - 48),
    0,
    48
  );

  ctx.fillStyle = c3;
  roundRectPath(ctx, -110, 70, 220, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 13px Inter, system-ui, sans-serif';
  ctx.fillText(
    fitSingleLineText(ctx, profile.cityArea || 'Local Special', 196),
    0,
    92
  );
  ctx.restore();
}

/**
 * Renders a single 540×960 (9:16) UGC Reel frame at timestamp `timeSec` onto a 2D canvas context.
 */
export function drawReelFrame(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  config: ReelRenderConfig,
  loadedImages: Array<HTMLImageElement | null>
) {
  const w = REEL_WIDTH;
  const h = REEL_HEIGHT;
  const safeW = w - SAFE_MARGIN_X * 2; // 444px horizontal safe zone
  const totalSec = clampReelDuration(config.durationSec);
  const clampedTime = Math.min(Math.max(0, timeSec), totalSec);
  const colors = getPaletteColors(config.brandDNA);
  const [primaryHex, secondaryHex, accentHex] = colors;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const scenes = config.scenes.length
    ? config.scenes
    : [
        {
          id: 'default-1',
          timeRange: '0-3s',
          startSec: 0,
          endSec: 3,
          title: 'Visual Hook',
          spokenLine: config.hookText,
          onScreenCaption: config.hookText,
          cameraAngle: 'Close-up',
        },
      ];

  const validImages = loadedImages.filter(
    (im): im is HTMLImageElement => Boolean(im && im.naturalWidth > 0 && im.naturalHeight > 0)
  );

  let sceneIndex = scenes.findIndex(
    (s) => clampedTime >= s.startSec && clampedTime < s.endSec
  );
  if (sceneIndex === -1) {
    sceneIndex = scenes.length - 1;
  }
  const activeScene = scenes[sceneIndex];
  const sceneSpan = Math.max(0.5, activeScene.endSec - activeScene.startSec);
  const progressInScene = Math.min(
    1,
    Math.max(0, (clampedTime - activeScene.startSec) / sceneSpan)
  );

  const endCardStart = Math.max(totalSec - 2.8, 3.2);
  const isEndCard = clampedTime >= endCardStart;
  const isHookWindow = clampedTime < 3.0;

  ctx.clearRect(0, 0, w, h);

  // 1. Background Media / End Card Surface
  if (isEndCard) {
    const endProgress = Math.min(
      1,
      (clampedTime - endCardStart) / Math.max(0.1, totalSec - endCardStart)
    );
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#0F172A');
    bgGrad.addColorStop(0.65, primaryHex);
    bgGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(w * 0.85, h * 0.18, 170, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = secondaryHex;
    ctx.beginPath();
    ctx.arc(w * 0.12, h * 0.84, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Closing CTA Card strictly within 48px safe margins
    const cardPop = 0.94 + Math.min(1, endProgress * 3) * 0.06;
    ctx.save();
    ctx.translate(w / 2, h * 0.51);
    ctx.scale(cardPop, cardPop);

    const cw = safeW; // 444px
    const ch = 468;
    roundRectPath(ctx, -cw / 2, -ch / 2, cw, ch, 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    // Brand Initials Badge
    roundRectPath(ctx, -32, -ch / 2 + 30, 64, 64, 18);
    ctx.fillStyle = primaryHex;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '700 30px Inter, system-ui, sans-serif';
    ctx.fillText((config.profile.businessName || 'M')[0].toUpperCase(), 0, -ch / 2 + 73);

    // Business Name auto-scaled to safe inner width
    const nameFit = fitWrappedText(ctx, config.profile.businessName, cw - 52, 26, 18, 700, 2);
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 ${nameFit.fontSize}px Inter, system-ui, sans-serif`;
    nameFit.lines.forEach((line, idx) => {
      ctx.fillText(line, 0, -ch / 2 + 132 + idx * nameFit.lineHeight);
    });

    // Location subtitle
    ctx.fillStyle = '#64748B';
    ctx.font = '600 14px Inter, system-ui, sans-serif';
    ctx.fillText(
      fitSingleLineText(ctx, config.profile.cityArea || 'Local Store', cw - 56),
      0,
      -ch / 2 + 206
    );

    // Divider
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-cw / 2 + 32, -ch / 2 + 230);
    ctx.lineTo(cw / 2 - 32, -ch / 2 + 230);
    ctx.stroke();

    // Key Offer auto-scaled cleanly
    const offerFit = fitWrappedText(ctx, config.profile.keyOffer, cw - 56, 19, 14, 600, 3);
    ctx.fillStyle = '#1E293B';
    ctx.font = `600 ${offerFit.fontSize}px Inter, system-ui, sans-serif`;
    offerFit.lines.forEach((line, idx) => {
      ctx.fillText(line, 0, -ch / 2 + 270 + idx * offerFit.lineHeight);
    });

    // Primary CTA Pill Button
    const btnW = cw - 64;
    const btnH = 54;
    roundRectPath(ctx, -btnW / 2, ch / 2 - 82, btnW, btnH, 14);
    ctx.fillStyle = primaryHex;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 17px Inter, system-ui, sans-serif';
    ctx.fillText(
      fitSingleLineText(ctx, `${config.profile.primaryGoal || 'Claim Offer'}  →`, btnW - 28),
      0,
      ch / 2 - 49
    );

    ctx.restore();
  } else {
    // Draw product image via shared aspect-ratio-safe helper OR branded gradient fallback
    const img = validImages.length > 0 ? validImages[sceneIndex % validImages.length] : null;
    if (img) {
      drawImageIn9x16(ctx, img, w, h, config.framingMode, progressInScene);
    } else {
      drawBrandedFallbackBackdrop(ctx, w, h, colors, sceneIndex, progressInScene, config.profile);
    }

    // Contrast Scrims (top & bottom)
    const topGrad = ctx.createLinearGradient(0, 0, 0, 195);
    topGrad.addColorStop(0, 'rgba(15, 23, 42, 0.80)');
    topGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, 195);

    const botGrad = ctx.createLinearGradient(0, h - 410, 0, h);
    botGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
    botGrad.addColorStop(0.45, 'rgba(15, 23, 42, 0.72)');
    botGrad.addColorStop(1, 'rgba(15, 23, 42, 0.94)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, h - 410, w, 410);
  }

  // 2. Top Segmented Reel Progress Bars + Handle + Timer (strictly inside 48px safe margin)
  const barY = 26;
  const barGap = 8;
  const segCount = scenes.length;
  const segW = (safeW - barGap * (segCount - 1)) / segCount;

  scenes.forEach((scene, idx) => {
    const sx = SAFE_MARGIN_X + idx * (segW + barGap);
    roundRectPath(ctx, sx, barY, segW, 5, 3);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.fill();

    let fillFrac = 0;
    if (clampedTime >= scene.endSec) fillFrac = 1;
    else if (clampedTime > scene.startSec) {
      fillFrac =
        (clampedTime - scene.startSec) / Math.max(0.1, scene.endSec - scene.startSec);
    }
    if (fillFrac > 0) {
      roundRectPath(ctx, sx, barY, segW * fillFrac, 5, 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }
  });

  // Brand Handle Pill (left-aligned to SAFE_MARGIN_X)
  const rawHandle = `@${(config.profile.businessName || 'marketlens')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 18)}`;

  ctx.save();
  const timerW = 68;
  const maxHandlePillW = safeW - timerW - 14;
  ctx.font = '600 13px Inter, system-ui, sans-serif';
  const fittedHandle = fitSingleLineText(ctx, rawHandle, maxHandlePillW - 56);
  const handlePillW = Math.min(maxHandlePillW, ctx.measureText(fittedHandle).width + 58);

  roundRectPath(ctx, SAFE_MARGIN_X, 46, handlePillW, 38, 19);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.74)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(SAFE_MARGIN_X + 20, 65, 12, 0, Math.PI * 2);
  ctx.fillStyle = primaryHex;
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = '700 12px Inter, system-ui, sans-serif';
  ctx.fillText((config.profile.businessName || 'M')[0].toUpperCase(), SAFE_MARGIN_X + 20, 69);

  ctx.textAlign = 'left';
  ctx.font = '600 13px Inter, system-ui, sans-serif';
  ctx.fillText(fittedHandle, SAFE_MARGIN_X + 40, 70);

  // Timer pill right-aligned to w - SAFE_MARGIN_X
  const mins = Math.floor(clampedTime / 60);
  const secs = Math.floor(clampedTime % 60);
  const timeText = `${mins}:${secs.toString().padStart(2, '0')}`;
  roundRectPath(ctx, w - SAFE_MARGIN_X - timerW, 46, timerW, 38, 19);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.74)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText(timeText, w - SAFE_MARGIN_X - timerW / 2, 70);
  ctx.restore();

  // Optional Variant indicator badge (inside safe margin)
  if (config.variantLabel) {
    ctx.save();
    roundRectPath(ctx, SAFE_MARGIN_X, 94, 124, 26, 13);
    ctx.fillStyle = 'rgba(79, 70, 229, 0.92)';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '700 11px Inter, system-ui, sans-serif';
    ctx.fillText(config.variantLabel, SAFE_MARGIN_X + 62, 111);
    ctx.restore();
  }

  // 3. Foreground Hook (0-3s) OR Middle Scene Captions (strict 48px left/right safe zone + auto font scaling)
  if (!isEndCard) {
    const enterAlpha = Math.min(1, progressInScene * 5);
    const enterSlide = (1 - enterAlpha) * 12;

    ctx.save();
    ctx.globalAlpha = enterAlpha;
    ctx.translate(0, enterSlide);

    const captionText = isHookWindow
      ? config.hookText
      : activeScene.onScreenCaption || activeScene.spokenLine;

    const rawBadgeText = isHookWindow
      ? `${config.hookType.toUpperCase()} HOOK • 0–3s`
      : `${activeScene.timeRange} • ${activeScene.title.toUpperCase()}`;

    const boxX = SAFE_MARGIN_X;
    const boxW = safeW; // 444px
    const innerPadX = 20;
    const innerTextW = boxW - innerPadX * 2; // 404px

    ctx.font = '700 11px "JetBrains Mono", monospace';
    const badgeText = fitSingleLineText(ctx, rawBadgeText, innerTextW - 24);
    const badgePillW = Math.min(innerTextW, ctx.measureText(badgeText).width + 24);

    if (config.visualTheme === 'Bold Subtitles') {
      const fitted = fitWrappedText(
        ctx,
        captionText,
        innerTextW,
        isHookWindow ? 24 : 21,
        15,
        700,
        4
      );
      const boxH = fitted.lines.length * fitted.lineHeight + 66;
      const boxY = h - boxH - 112;

      roundRectPath(ctx, boxX, boxY, boxW, boxH, 18);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.fill();
      ctx.strokeStyle = isHookWindow ? primaryHex : '#E2E8F0';
      ctx.lineWidth = isHookWindow ? 3 : 1.5;
      ctx.stroke();

      roundRectPath(ctx, boxX + innerPadX, boxY + 16, badgePillW, 24, 12);
      ctx.fillStyle = isHookWindow ? primaryHex : '#0F172A';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(badgeText, boxX + innerPadX + 12, boxY + 32);

      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'left';
      ctx.font = `700 ${fitted.fontSize}px Inter, system-ui, sans-serif`;
      fitted.lines.forEach((line, idx) => {
        ctx.fillText(line, boxX + innerPadX, boxY + 66 + idx * fitted.lineHeight);
      });
    } else if (config.visualTheme === 'Minimal Clean') {
      const fitted = fitWrappedText(
        ctx,
        captionText,
        innerTextW,
        isHookWindow ? 23 : 20,
        15,
        600,
        4
      );
      const boxH = fitted.lines.length * fitted.lineHeight + 54;
      const boxY = h - boxH - 112;

      roundRectPath(ctx, boxX, boxY, boxW, boxH, 18);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.80)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#E2E8F0';
      ctx.textAlign = 'center';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(badgeText, w / 2, boxY + 26);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `600 ${fitted.fontSize}px Inter, system-ui, sans-serif`;
      fitted.lines.forEach((line, idx) => {
        ctx.fillText(line, w / 2, boxY + 56 + idx * fitted.lineHeight);
      });
    } else {
      const fitted = fitWrappedText(
        ctx,
        captionText,
        innerTextW,
        isHookWindow ? 24 : 21,
        15,
        800,
        4
      );
      const boxH = fitted.lines.length * fitted.lineHeight + 62;
      const boxY = h - boxH - 112;

      roundRectPath(ctx, boxX, boxY, boxW, boxH, 18);
      ctx.fillStyle = isHookWindow ? '#F59E0B' : '#0F172A';
      ctx.fill();
      ctx.strokeStyle = isHookWindow ? '#FFFFFF' : '#F59E0B';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = isHookWindow ? '#0F172A' : '#F59E0B';
      ctx.textAlign = 'left';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(badgeText, boxX + innerPadX, boxY + 28);

      ctx.fillStyle = isHookWindow ? '#0F172A' : '#FFFFFF';
      ctx.font = `800 ${fitted.fontSize}px Inter, system-ui, sans-serif`;
      fitted.lines.forEach((line, idx) => {
        ctx.fillText(line, boxX + innerPadX, boxY + 60 + idx * fitted.lineHeight);
      });
    }
    ctx.restore();

    // Persistent Bottom CTA Strip (strictly inside 48px safe margin)
    ctx.save();
    ctx.font = '700 14px Inter, system-ui, sans-serif';
    const maxCtaW = safeW - 118;
    const ctaText = fitSingleLineText(
      ctx,
      `${config.profile.primaryGoal || 'Order Now'}  →`,
      maxCtaW - 36
    );
    const ctaPillW = Math.min(maxCtaW, ctx.measureText(ctaText).width + 38);

    roundRectPath(ctx, SAFE_MARGIN_X, h - 84, ctaPillW, 42, 21);
    ctx.fillStyle = primaryHex;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.fillText(ctaText, SAFE_MARGIN_X + 18, h - 58);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.80)';
    ctx.font = '600 12px Inter, system-ui, sans-serif';
    ctx.fillText('MarketLens AI', w - SAFE_MARGIN_X, h - 58);
    ctx.restore();
  }
}

/**
 * Encodes a complete 9:16 UGC Reel directly in the browser using HTML5 Canvas + MediaRecorder
 * and returns a downloadable `.webm` object URL artifact. Supports clean cancellation via `AbortSignal`
 * and guarantees disposal of timers, media stream tracks, and recorder listeners.
 */
export async function renderReelToWebM(
  config: ReelRenderConfig,
  onProgress: (percent: number) => void,
  signal?: AbortSignal
): Promise<RenderedVideoArtifact> {
  const mimeType = detectSupportedWebMMimeType();
  if (!mimeType) {
    throw new Error(
      'Your browser does not support WebM MediaRecorder video recording. Please try Chrome or Edge.'
    );
  }
  if (signal?.aborted) {
    throw new DOMException('Render aborted', 'AbortError');
  }

  const canvas = document.createElement('canvas');
  canvas.width = REEL_WIDTH;
  canvas.height = REEL_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for video rendering.');
  }

  const loadedImages = await preloadReelImages(
    config.profile.productImages.map((img) => img.dataUrl)
  );
  if (signal?.aborted) {
    throw new DOMException('Render aborted', 'AbortError');
  }

  drawReelFrame(ctx, 0, config, loadedImages);

  const stream = canvas.captureStream(REEL_FPS);
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 2_800_000,
  });

  const chunks: BlobPart[] = [];
  let frameTimerId: number | null = null;

  const cleanupResources = () => {
    if (frameTimerId !== null) {
      window.clearTimeout(frameTimerId);
      frameTimerId = null;
    }
    recorder.ondataavailable = null;
    recorder.onstop = null;
    recorder.onerror = null;
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch {
        // Ignore already-stopped track errors
      }
    });
  };

  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  const recordingDone = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mimeType }));
    };
    recorder.onerror = (ev) => {
      reject(new Error(`Video recorder error: ${String(ev)}`));
    };
  });

  try {
    recorder.start(250);
    onProgress(1);

    const durationMs = config.durationSec * 1000;
    const startWall = performance.now();

    await new Promise<void>((resolve, reject) => {
      const handleAbort = () => {
        if (frameTimerId !== null) {
          window.clearTimeout(frameTimerId);
          frameTimerId = null;
        }
        reject(new DOMException('Render aborted', 'AbortError'));
      };

      if (signal) {
        if (signal.aborted) {
          handleAbort();
          return;
        }
        signal.addEventListener('abort', handleAbort, { once: true });
      }

      const step = () => {
        if (signal?.aborted) {
          handleAbort();
          return;
        }
        const elapsedMs = performance.now() - startWall;
        const currentSec = Math.min(config.durationSec, elapsedMs / 1000);
        drawReelFrame(ctx, currentSec, config, loadedImages);

        const pct = Math.min(
          99,
          Math.max(1, Math.round((elapsedMs / durationMs) * 100))
        );
        onProgress(pct);

        if (elapsedMs < durationMs) {
          frameTimerId = window.setTimeout(step, 1000 / REEL_FPS);
        } else {
          drawReelFrame(ctx, config.durationSec, config, loadedImages);
          if (signal) {
            signal.removeEventListener('abort', handleAbort);
          }
          resolve();
        }
      };

      step();
    });

    if (recorder.state !== 'inactive') {
      recorder.stop();
    }
    const blob = await recordingDone;
    cleanupResources();

    if (signal?.aborted) {
      throw new DOMException('Render aborted', 'AbortError');
    }

    onProgress(100);
    const url = URL.createObjectURL(blob);
    const slug = (config.profile.businessName || 'marketlens-reel')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const variantSuffix = config.variantLabel
      ? `-${config.variantLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
      : '-variant-a';

    return {
      url,
      mimeType,
      fileName: `marketlens-ai-${slug}${variantSuffix}-${config.durationSec}s.webm`,
      durationSec: config.durationSec,
      sizeKB: Math.max(1, Math.round(blob.size / 1024)),
      variantLabel: config.variantLabel || 'Variant A',
      hookText: config.hookText,
    };
  } catch (err) {
    if (recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        // Ignore stop error on aborted recorder
      }
    }
    cleanupResources();
    throw err;
  }
}
