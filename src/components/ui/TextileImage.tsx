'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface TextileImageProps {
  src?: string;
  secondarySrc?: string;
  alt: string;
  aspect?: '3/4' | '4/5' | '16/9' | '4/3' | '1/1' | 'auto';
  hoverZoom?: boolean;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  sizes?: string;
}

const ASPECT_MAP: Record<NonNullable<TextileImageProps['aspect']>, string> = {
  '3/4': 'aspect-3/4',
  '4/5': 'aspect-4/5',
  '16/9': 'aspect-video',
  '4/3': 'aspect-4/3',
  '1/1': 'aspect-square',
  auto: '',
};

export function TextileImage({
  src,
  secondarySrc,
  alt,
  aspect = '3/4',
  hoverZoom = false,
  priority = false,
  className = '',
  imgClassName = '',
}: TextileImageProps) {
  const [failed, setFailed] = useState(false);
  const [secondaryFailed, setSecondaryFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setFailed(false);
    const isCached = Boolean(imgRef.current?.complete && imgRef.current.naturalWidth > 0);
    setLoaded(isCached);
  }, [src]);

  useEffect(() => {
    setSecondaryFailed(false);
  }, [secondarySrc]);

  const showFallback = !src || failed;
  const hasSecondary = Boolean(secondarySrc && secondarySrc !== src && !secondaryFailed);

  return (
    <div
      className={`relative w-full overflow-hidden bg-surface-alt ${ASPECT_MAP[aspect]} ${className}`.trim()}
      aria-busy={!showFallback && !loaded ? 'true' : undefined}
    >
      {!showFallback && !loaded ? (
        <div className="img-skeleton absolute inset-0" aria-hidden="true" />
      ) : null}

      {showFallback ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-surface-alt text-muted">
          <svg
            className="h-9 w-9 text-accent/60 mb-2"
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            aria-hidden="true"
          >
            <path d="M8 12L24 4L40 12V36L24 44L8 36V12Z" />
            <path d="M24 4V44M8 12L40 36M40 12L8 36" opacity="0.4" />
          </svg>
          <span className="text-xs font-medium text-muted line-clamp-2">{alt}</span>
        </div>
      ) : (
        <>
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            decoding={priority ? 'sync' : 'async'}
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => {
              setFailed(true);
              setLoaded(true);
            }}
            className={`h-full w-full object-cover transition-opacity duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${hoverZoom ? 'editorial-zoom' : ''} ${imgClassName}`.trim()}
          />

          {hasSecondary ? (
            <img
              src={secondarySrc}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              referrerPolicy="no-referrer"
              onError={() => setSecondaryFailed(true)}
              className={`product-secondary-img absolute inset-0 h-full w-full object-cover ${
                hoverZoom ? 'editorial-zoom' : ''
              } ${imgClassName}`.trim()}
            />
          ) : null}
        </>
      )}
    </div>
  );
}
