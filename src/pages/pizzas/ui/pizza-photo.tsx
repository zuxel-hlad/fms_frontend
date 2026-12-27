import { Pizza } from 'lucide-react';
import { type JSX, useState } from 'react';

import { cn } from '@/shared/lib/utils';

interface PizzaPhotoProps {
  imgUrl: string;
  className?: string;
}

export function PizzaPhoto({ imgUrl, className }: PizzaPhotoProps): JSX.Element {
  const [failedUrl, setFailedUrl] = useState<string>('');

  const isPhotoShown = Boolean(imgUrl) && imgUrl !== failedUrl;

  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-13 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-photo text-muted-foreground',
        className,
      )}
    >
      {isPhotoShown ? (
        <img
          src={imgUrl}
          alt=""
          loading="lazy"
          onError={() => setFailedUrl(imgUrl)}
          className="size-[88%] object-contain"
        />
      ) : (
        <Pizza className="size-2/5" />
      )}
    </span>
  );
}
