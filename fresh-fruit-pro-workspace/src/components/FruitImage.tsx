import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

interface FruitImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const FruitImage: React.FC<FruitImageProps> = ({
  src,
  alt,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#eae8e7] text-[#3f4a3c] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-8 h-8 text-[#006e1c] mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-[#3f4a3c] line-clamp-2">
          {alt}
        </span>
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
};
