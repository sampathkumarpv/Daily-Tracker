import { useEffect, useState, type CSSProperties } from 'react';
import { hexToRgb, recolorImageBands } from '../../utils/recolorImage';
import { notebookHexOf, pickBackCardColor } from '../../utils/notebookColor';

// Icons8 card pack (icons8-red-card-80.png): a front card and a back card, drawn in red and yellow.
const CARD_ICON_SRC = '/images/notebook-card-icon.png';
// Output resolution. Large enough for high-DPI screens at the sizes the app uses.
const ARTWORK_PX = 48;
// Front card: the red hues, which wrap through 0° (330° → 20°).
const FRONT_CARD_BAND = { hueMin: 330, hueMax: 20, minSaturation: 0.25 } as const;
// Back card: the yellow hues.
const BACK_CARD_BAND = { hueMin: 30, hueMax: 70, minSaturation: 0.2 } as const;

/** Produces the card pack with the front card in `frontHex` and the back card in `backHex`. */
const useCardPackIcon = (frontHex: string, backHex: string): string => {
  const [src, setSrc] = useState(CARD_ICON_SRC);

  useEffect(() => {
    const front = hexToRgb(frontHex);
    const back = hexToRgb(backHex);
    if (!front || !back) return;
    let active = true;
    recolorImageBands(
      CARD_ICON_SRC,
      [
        { ...FRONT_CARD_BAND, target: front },
        { ...BACK_CARD_BAND, target: back },
      ],
      ARTWORK_PX,
    )
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => {
        // Keep the artwork as drawn if recolouring fails
      });
    return () => {
      active = false;
    };
  }, [frontHex, backHex]);

  return src;
};

interface Props {
  /** Stable notebook id. Drives the back card's colour, so it does not change between renders. */
  notebookId: string | number;
  /** The notebook's colour, as stored (hex or a legacy key). Used for the front card. */
  color: string;
  size?: number;
  title?: string;
  onClick?: () => void;
  style?: CSSProperties;
}

/** A notebook's icon: front card in the notebook colour, back card in a different palette colour. */
export function NotebookIcon({ notebookId, color, size = 14, title, onClick, style }: Props) {
  const frontHex = notebookHexOf(color);
  const backHex = pickBackCardColor(notebookId, frontHex);
  const src = useCardPackIcon(frontHex, backHex);

  return (
    <img
      src={src}
      alt=""
      title={title}
      onClick={onClick}
      width={size}
      height={size}
      style={{ display: 'block', flexShrink: 0, cursor: onClick ? 'pointer' : undefined, ...style }}
    />
  );
}
