import type { ProductImage } from '../types';

export const MAX_PRODUCT_IMAGES = 5;
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatIndianNumber(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN').format(safe);
}

export function calculateROAS(revenue: number, spend: number): number {
  if (spend <= 0) return 0;
  return Number((revenue / spend).toFixed(2));
}

export function calculateCPL(spend: number, leads: number): number {
  if (leads <= 0) return 0;
  return Math.round(spend / leads);
}

export function calculateCTR(clicks: number, impressions: number): number {
  if (impressions <= 0) return 0;
  return Number(((clicks / impressions) * 100).toFixed(1));
}

export function normalizeHex(hex: string, fallback = '#4F46E5'): string {
  const cleaned = (hex || '').trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(cleaned)) {
    return cleaned.toUpperCase();
  }
  if (/^[0-9A-Fa-f]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return fallback;
}

export function estimateDataUrlKB(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  const payload = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  return Math.max(1, Math.round((payload.length * 3) / 4 / 1024));
}

export async function compressImageFile(file: File): Promise<ProductImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`"${file.name}" is not a supported image format.`);
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error(`"${file.name}" exceeds the 2 MB file size limit.`);
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
    reader.readAsDataURL(file);
  });

  // Compress via offscreen canvas to keep localStorage fast and payloads lightweight
  const compressedDataUrl = await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 900;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      const output = canvas.toDataURL('image/jpeg', 0.78);
      resolve(output);
    };
    img.onerror = () => reject(new Error(`Could not decode "${file.name}".`));
    img.src = rawDataUrl;
  });

  return {
    id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
    dataUrl: compressedDataUrl,
    sizeKB: estimateDataUrlKB(compressedDataUrl),
  };
}

export interface BrandedCardSpec {
  brand: string;
  title: string;
  subtitle: string;
  priceTag: string;
  bgFrom: string;
  bgTo: string;
  accent: string;
  ink: string;
  motif: 'coffee' | 'fabric' | 'fitness';
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function createBrandedSvgCardDataUrl(spec: BrandedCardSpec): string {
  const motifGraphic =
    spec.motif === 'coffee'
      ? `
        <g transform="translate(260, 56)" opacity="0.92">
          <rect x="18" y="34" width="64" height="58" rx="14" fill="${spec.accent}" fill-opacity="0.22" stroke="${spec.accent}" stroke-width="2.5"/>
          <path d="M82 46 H94 C102 46 106 52 106 60 C106 68 102 74 94 74 H82" fill="none" stroke="${spec.accent}" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M36 22 C36 14 44 14 44 6 M54 22 C54 14 62 14 62 6" fill="none" stroke="${spec.accent}" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="12" y1="100" x2="88" y2="100" stroke="${spec.accent}" stroke-width="2.5" stroke-linecap="round"/>
        </g>`
      : spec.motif === 'fabric'
        ? `
        <g transform="translate(265, 52)" opacity="0.92">
          <rect x="14" y="14" width="80" height="80" rx="12" fill="${spec.accent}" fill-opacity="0.16" stroke="${spec.accent}" stroke-width="2.5"/>
          <path d="M54 24 L80 54 L54 84 L28 54 Z" fill="${spec.accent}" fill-opacity="0.25" stroke="${spec.accent}" stroke-width="2"/>
          <circle cx="54" cy="54" r="9" fill="${spec.accent}"/>
          <path d="M14 34 H94 M14 74 H94" stroke="${spec.accent}" stroke-width="1.5" stroke-dasharray="4 4"/>
        </g>`
        : `
        <g transform="translate(256, 56)" opacity="0.95">
          <rect x="12" y="32" width="14" height="44" rx="4" fill="${spec.accent}"/>
          <rect x="29" y="22" width="12" height="64" rx="4" fill="${spec.accent}" fill-opacity="0.75"/>
          <rect x="41" y="48" width="38" height="12" rx="3" fill="${spec.accent}"/>
          <rect x="79" y="22" width="12" height="64" rx="4" fill="${spec.accent}" fill-opacity="0.75"/>
          <rect x="94" y="32" width="14" height="44" rx="4" fill="${spec.accent}"/>
        </g>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${spec.bgFrom}"/>
      <stop offset="100%" stop-color="${spec.bgTo}"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" rx="16" fill="url(#bg)"/>
  <circle cx="340" cy="40" r="92" fill="${spec.accent}" fill-opacity="0.09"/>
  <circle cx="30" cy="255" r="76" fill="${spec.accent}" fill-opacity="0.08"/>
  ${motifGraphic}
  <rect x="24" y="24" width="146" height="24" rx="12" fill="${spec.accent}" fill-opacity="0.14"/>
  <text x="36" y="40" fill="${spec.accent}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="0.4">${escapeXml(spec.brand.toUpperCase().slice(0, 20))}</text>
  <text x="24" y="138" fill="${spec.ink}" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="700">${escapeXml(spec.title)}</text>
  <text x="24" y="164" fill="${spec.ink}" fill-opacity="0.72" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="500">${escapeXml(spec.subtitle)}</text>
  <rect x="24" y="210" width="176" height="36" rx="10" fill="${spec.accent}"/>
  <text x="40" y="233" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="700">${escapeXml(spec.priceTag)}</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
