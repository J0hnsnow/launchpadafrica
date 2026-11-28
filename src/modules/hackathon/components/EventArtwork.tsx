import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Event names are rendered alongside the artwork, so the image is decorative. */
export function EventArtwork({ image, children, className }: {
  image?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn('brand-artwork', className)} aria-hidden="true">
      {children}
      {image && (
        <span
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${JSON.stringify(image)})` }}
        />
      )}
    </span>
  );
}
