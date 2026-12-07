import { useEffect, useState } from 'react';
import { Gamepad2 } from 'lucide-react';

interface GameArtworkProps {
  src: string;
  alt: string;
  title: string;
  accentColor?: string;
  className?: string;
  variant?: 'banner' | 'icon';
}

export function GameArtwork({
  src,
  alt,
  title,
  accentColor = '#2563EB',
  className = '',
  variant = 'banner',
}: GameArtworkProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center text-white select-none ${className}`}
        style={{
          background: `linear-gradient(135deg, ${accentColor} 0%, #0F172A 100%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <Gamepad2
          className={variant === 'icon' ? 'w-6 h-6 opacity-90' : 'w-10 h-10 opacity-90 mb-2'}
          aria-hidden="true"
        />
        {variant === 'banner' && (
          <span className="font-display font-semibold text-sm tracking-tight px-4 text-center opacity-95">
            {title}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
