"use client";

import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import { DISPLAY_IMAGES } from "./display-images";

type SiteImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string;
  width: number;
  height: number;
  priority?: boolean;
  unoptimized?: boolean;
};

/** Prebuilt local image sizes avoid first-visit image transforms and oversized downloads. */
export default function SiteImage({ src, width, height, priority = false, unoptimized: _unoptimized, sizes, loading, fetchPriority, onError, ...props }: SiteImageProps) {
  const [failedVariantSource, setFailedVariantSource] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const variants = failedVariantSource === src ? undefined : DISPLAY_IMAGES[src];
  const fallback = variants?.find(image => image.width >= width) ?? variants?.at(-1);
  useEffect(() => {
    const image = imageRef.current;
    // Eager images can fail before hydration attaches the error handler.
    if (DISPLAY_IMAGES[src] && image?.complete && image.naturalWidth === 0) {
      setFailedVariantSource(src);
    }
  }, [src]);
  return (
    // Local variants are generated ahead of deployment; external approved images retain their URL.
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} ref={imageRef} src={fallback?.src ?? src} width={width} height={height}
      srcSet={variants?.map(image => `${image.src} ${image.width}w`).join(", ")}
      sizes={variants ? (sizes ?? (width <= 256 ? `${width}px` : `(max-width: 760px) calc(100vw - 3rem), ${Math.min(width, 960)}px`)) : sizes}
      loading={priority ? "eager" : loading ?? "lazy"}
      decoding="async" fetchPriority={priority ? "high" : fetchPriority ?? "auto"}
      onError={event => {
        onError?.(event);
        // A failed responsive asset must not leave the original artwork broken.
        // Removing the whole srcset lets the browser actually use the PNG/JPEG.
        if (variants) setFailedVariantSource(src);
      }} />
  );
}
