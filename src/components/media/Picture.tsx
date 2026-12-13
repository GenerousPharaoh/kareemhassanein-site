import type { Still } from '@/lib/media';

type Props = {
  media: Still;
  /** The rendered width, as a sizes attribute, so the browser picks the right file. */
  sizes: string;
  priority?: boolean;
  eager?: boolean;
  className?: string;
};

// Work images can be cached for a day. Use the same revision in the
// phone, responsive pictures and enlarged gallery so their themes agree.
export function stillUrl(src: string, width: number, format: 'avif' | 'webp' = 'webp') {
  const version = src.startsWith('/work-media/folio/') ? '?v=light'
    : src.startsWith('/work-media/tax-relief-counsel/') ? '?v=47578d9' : '';
  return `${src}-${width}.${format}${version}`;
}

/** AVIF with a WebP fallback at every generated width; intrinsic size set to prevent layout shift. */
export function Picture({ media, sizes, priority = false, eager = false, className }: Props) {
  const set = (fmt: 'avif' | 'webp') => media.widths.map((w) => `${stillUrl(media.src, w, fmt)} ${w}w`).join(', ');
  const fallback = stillUrl(media.src, media.widths[Math.min(1, media.widths.length - 1)]);
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={fallback}
        width={media.w}
        height={media.h}
        alt={media.alt}
        loading={priority || eager ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : undefined}
      />
    </picture>
  );
}
