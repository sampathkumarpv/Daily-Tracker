import { useState, useEffect } from 'react';

interface Props {
  message: string;
  onComplete: () => void;
}

/**
 * AnimatedReminder - Tom & Jerry walking across the screen!
 *
 * A cute reminder animation with Tom and Jerry walking together.
 */
export function AnimatedReminder({ message, onComplete }: Props) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onComplete();
    }, 12000); // 12 seconds for a nice slow walk

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!isVisible) return null;

  return (
    <>
      {/* Tom & Jerry walking together */}
      <div
        style={{
          position: 'fixed',
          bottom: 20,
          left: 0,
          zIndex: 9999,
          animation: 'walkAcross 12s linear forwards',
          pointerEvents: 'none',
        }}
      >
        <img
          src="/images/tom-jerry.gif"
          alt="Tom and Jerry"
          style={{
            width: 200,
            height: 200,
            objectFit: 'contain',
          }}
        />
      </div>

      <style>{`
        @keyframes walkAcross {
          0% { transform: translateX(-250px); }
          100% { transform: translateX(calc(100vw + 50px)); }
        }
      `}</style>
    </>
  );
}
