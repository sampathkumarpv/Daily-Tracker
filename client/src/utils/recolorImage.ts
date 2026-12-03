/**
 * Recolours hue bands of a raster image (for example, the green parts of an icon) and leaves
 * every other pixel untouched. Transparency is kept.
 *
 * Used so a multi-colour icon can follow user-chosen colours without being redrawn.
 * Results are cached per (source, bands, output size), so each combination is processed once.
 */

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

/** One hue band to replace, and the colour its pixels become. */
export interface RecolorBand {
  /** Hue band in degrees (0–360). A band with hueMin > hueMax wraps through 0°, as the reds do. */
  hueMin: number;
  hueMax: number;
  /** Ignore near-grey pixels, which have no clear hue (0–1). */
  minSaturation: number;
  target: RgbColor;
}

export interface RecolorOptions extends RecolorBand {
  /** Output width in px; height keeps the aspect ratio. Omit to keep the image's natural size. */
  outputWidth?: number;
}

const cache = new Map<string, string>();

const rgbToHsl = (r: number, g: number, b: number): { h: number; s: number } => {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;
  if (delta === 0) return { h: 0, s: 0 };

  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue: number;
  if (max === red) hue = ((green - blue) / delta) % 6;
  else if (max === green) hue = (blue - red) / delta + 2;
  else hue = (red - green) / delta + 4;
  return { h: (hue * 60 + 360) % 360, s: saturation };
};

const isInHueBand = (hue: number, hueMin: number, hueMax: number): boolean =>
  hueMin <= hueMax ? hue >= hueMin && hue <= hueMax : hue >= hueMin || hue <= hueMax;

const hexOf = ({ r, g, b }: RgbColor): string =>
  `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;

const bandKey = (band: RecolorBand): string =>
  `${band.hueMin}-${band.hueMax}-${band.minSaturation}-${hexOf(band.target)}`;

/**
 * Resolves to a data URL of `src` with each band's pixels recoloured.
 * Every pixel is classified from its original colour, so one band's output is never recoloured by another.
 * Rejects if the image cannot be loaded or drawn.
 */
export const recolorImageBands = (
  src: string,
  bands: readonly RecolorBand[],
  outputWidth?: number,
): Promise<string> => {
  const key = `${src}|${bands.map(bandKey).join('|')}|${outputWidth ?? 'natural'}`;
  const cached = cache.get(key);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      const scale = outputWidth ? outputWidth / image.naturalWidth : 1;
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('Canvas 2D context is not available'));
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      const data = pixels.data;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue; // fully transparent
        const { h, s } = rgbToHsl(data[i], data[i + 1], data[i + 2]);
        // The first band that matches wins
        const band = bands.find((b) => s >= b.minSaturation && isInHueBand(h, b.hueMin, b.hueMax));
        if (band) {
          data[i] = band.target.r;
          data[i + 1] = band.target.g;
          data[i + 2] = band.target.b;
        }
      }
      context.putImageData(pixels, 0, 0);

      const url = canvas.toDataURL('image/png');
      cache.set(key, url);
      resolve(url);
    };
    image.onerror = () => reject(new Error(`Could not load image: ${src}`));
    image.src = src;
  });
};

/** Single-band form of recolorImageBands. */
export const recolorImage = (src: string, options: RecolorOptions): Promise<string> =>
  recolorImageBands(src, [options], options.outputWidth);

/** Parses "#rrggbb" into RGB channels. Returns null for anything else. */
export const hexToRgb = (hex: string): RgbColor | null => {
  const match = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const value = parseInt(match[1], 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
};
