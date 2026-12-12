import { useState } from 'react';
import { Landmark } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  titleFallback?: string;
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  titleFallback,
  className = '',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden bg-gradient-to-br from-[#EFECE6] via-[#E5E0D5] to-[#D8E2DC] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <Landmark className="h-8 w-8 text-[#14532D] mb-2.5" strokeWidth={1.5} />
        {titleFallback && (
          <span className="font-display text-sm font-medium text-[#1C1917] max-w-[24ch]">
            {titleFallback}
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
