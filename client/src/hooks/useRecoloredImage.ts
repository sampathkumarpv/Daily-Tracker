import { useEffect, useState } from 'react';
import { hexToRgb, recolorImage } from '../utils/recolorImage';

interface RecolorBand {
  hueMin: number;
  hueMax: number;
  minSaturation: number;
}

/**
 * Returns a src whose hue band is recoloured to `targetHex`.
 * Shows the original image until the recoloured version is ready, and keeps it if recolouring fails
 * or `targetHex` is not a plain #rrggbb value.
 */
export const useRecoloredImage = (src: string, band: RecolorBand, targetHex: string): string => {
  const [resolvedSrc, setResolvedSrc] = useState(src);
  const { hueMin, hueMax, minSaturation } = band;

  useEffect(() => {
    const target = hexToRgb(targetHex);
    if (!target) {
      setResolvedSrc(src);
      return;
    }
    let active = true;
    recolorImage(src, { hueMin, hueMax, minSaturation, target })
      .then((url) => {
        if (active) setResolvedSrc(url);
      })
      .catch(() => {
        if (active) setResolvedSrc(src);
      });
    return () => {
      active = false;
    };
  }, [src, hueMin, hueMax, minSaturation, targetHex]);

  return resolvedSrc;
};
