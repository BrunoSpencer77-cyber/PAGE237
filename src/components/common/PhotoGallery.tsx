import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const imageFallback = (event: React.SyntheticEvent<HTMLImageElement>) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = '/media-placeholder.svg';
};

interface PhotoLightboxProps {
  images: string[];
  alt: string;
  onClose: () => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({ images, alt, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] bg-black/90" role="dialog" aria-modal="true" aria-label={`Photos : ${alt}`} onClick={onClose}>
      <button type="button" onClick={onClose} aria-label="Fermer les photos" className="fixed right-4 top-4 z-[101] flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25">
        <X className="h-5 w-5" />
      </button>
      <div className="mx-auto flex h-full max-w-5xl flex-col items-center gap-5 overflow-y-auto px-3 pb-8 pt-20 sm:px-8" onClick={event => event.stopPropagation()}>
        {images.map((image, index) => (
          <figure key={`${image}-${index}`} className="w-full shrink-0">
            <img src={image} onError={imageFallback} alt={`${alt} — photo ${index + 1}`} className="mx-auto max-h-[78vh] max-w-full rounded-lg object-contain" />
            {images.length > 1 && <figcaption className="mt-2 text-center text-sm text-white/75">{index + 1} / {images.length}</figcaption>}
          </figure>
        ))}
      </div>
    </div>
  );
};

interface PhotoGalleryProps {
  images: string[];
  alt: string;
  className?: string;
}

/** Two-photo listing preview; the second tile indicates the remaining photos. */
export const PhotoGallery: React.FC<PhotoGalleryProps> = ({ images, alt, className = '' }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const visibleImages = images.filter(Boolean).slice(0, 5);
  if (!visibleImages.length) return null;

  return (
    <>
      {visibleImages.length === 1 ? (
        <button type="button" onClick={event => { event.stopPropagation(); setIsOpen(true); }} aria-label={`Agrandir la photo : ${alt}`} className={`group relative block overflow-hidden bg-slate-100 ${className}`}>
          <img src={visibleImages[0]} onError={imageFallback} alt={alt} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
          <span className="sr-only">Agrandir la photo</span>
        </button>
      ) : (
        <div className={`grid grid-cols-2 gap-1 overflow-hidden bg-slate-100 ${className}`}>
          {visibleImages.slice(0, 2).map((image, index) => (
            <button key={`${image}-${index}`} type="button" onClick={event => { event.stopPropagation(); setIsOpen(true); }} aria-label={`Ouvrir les ${visibleImages.length} photos : ${alt}`} className="group relative min-h-0 min-w-0 overflow-hidden bg-slate-200">
              <img src={image} onError={imageFallback} alt={`${alt} — aperçu ${index + 1}`} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
              {index === 1 && visibleImages.length > 2 && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-lg font-semibold text-white">+{visibleImages.length - 2}</span>
              )}
            </button>
          ))}
        </div>
      )}
      {isOpen && <PhotoLightbox images={visibleImages} alt={alt} onClose={() => setIsOpen(false)} />}
    </>
  );
};

interface PhotoZoomProps {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
}

export const PhotoZoom: React.FC<PhotoZoomProps> = ({ src, alt, className = '', imageClassName = '' }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <>
      <button type="button" onClick={event => { event.stopPropagation(); setIsOpen(true); }} aria-label={`Agrandir : ${alt}`} className={`block cursor-zoom-in overflow-hidden ${className}`}>
        <img src={src} onError={imageFallback} alt={alt} className={imageClassName} />
      </button>
      {isOpen && <PhotoLightbox images={[src]} alt={alt} onClose={() => setIsOpen(false)} />}
    </>
  );
};
