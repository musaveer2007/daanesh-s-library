import React, { useState } from 'react';
import { LIBRARY_MEDIA } from '../../assets/media';

interface EditorialPortraitProps {
  variant?: 'hero' | 'about';
  caption?: string;
}

/**
 * Editorial Portrait Frame for Daanesh Durriya.
 *
 * Automatically displays `public/images/daanesh-portrait.jpg` with natural proportions
 * and zero image manipulation once placed in `public/images/`.
 * Until the portrait file is added, renders an art-directed publishing-house frame placeholder.
 */
export const EditorialPortrait: React.FC<EditorialPortraitProps> = ({
  variant = 'hero',
  caption = 'Daanesh Durriya — Founder & Curator',
}) => {
  const [imageError, setImageError] = useState(false);

  const aspectClass = variant === 'hero' ? 'aspect-[4/5] max-w-[380px]' : 'aspect-[4/5] max-w-[420px]';

  return (
    <figure className={`w-full ${aspectClass} mx-auto lg:ml-auto lg:mr-0`}>
      <div className="relative overflow-hidden border border-line bg-beige p-2.5 sm:p-3">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface">
          {!imageError ? (
            <img
              src={LIBRARY_MEDIA.ownerPortrait}
              alt="Daanesh Durriya, Founder of Daanesh Durriya's Library"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full flex-col justify-between bg-[#F6F3EE] p-6 sm:p-8 text-ink-primary">
              <div className="flex items-center justify-between border-b border-ink-primary/10 pb-3">
                <span className="font-sans text-[10px] uppercase tracking-editorial text-ink-secondary">
                  Editorial Portrait
                </span>
                <span className="font-literary text-xs italic text-burgundy">Est. Collection</span>
              </div>

              <div className="my-auto text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center border border-ink-primary/15 bg-canvas/70">
                  <span className="font-serif text-2xl tracking-wider text-burgundy">DD</span>
                </div>
                <p className="font-serif text-xl text-ink-primary">Daanesh Durriya</p>
                <p className="mt-1.5 font-literary text-base italic text-ink-secondary">
                  Founder &amp; Library Curator
                </p>
                <p className="mx-auto mt-5 max-w-[210px] font-sans text-[11px] leading-relaxed text-ink-muted">
                  Place actual portrait at{' '}
                  <code className="bg-canvas px-1 py-0.5 text-[10px] text-ink-primary">
                    public/images/daanesh-portrait.jpg
                  </code>
                </p>
              </div>

              <div className="border-t border-ink-primary/10 pt-3 text-center">
                <span className="font-sans text-[10px] uppercase tracking-editorial text-ink-muted">
                  4 : 5 Portrait Frame
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {caption && (
        <figcaption className="mt-3 flex items-center justify-between border border-line bg-canvas/95 px-3 py-2 text-[11px] text-ink-primary">
          <span className="font-literary text-sm italic text-ink-primary">{caption}</span>
          <span className="h-px w-8 bg-line" />
        </figcaption>
      )}
    </figure>
  );
};
