/**
 * Centralized Media & Asset Configuration
 *
 * To integrate Daanesh Durriya's actual portrait photograph or real book cover scans:
 * 1. Drop her portrait at `public/images/daanesh-portrait.jpg`
 * 2. Drop book cover photos at `public/covers/<book-slug>.jpg`
 * The UI automatically renders real photographs when present and falls back
 * gracefully to refined editorial placeholders when files are not yet added.
 */

export const LIBRARY_MEDIA = {
  ownerPortrait: '/images/daanesh-portrait.jpg',
  heroBackground: '/images/hero-library-bg.webp',
  heroBackgroundFallback: '/images/hero-library-bg.jpg',
  coverBasePath: '/images/books',
} as const;

export function getBookCoverUrl(slug: string, customCover?: string): string {
  if (customCover) return customCover;
  return `${LIBRARY_MEDIA.coverBasePath}/${slug}.jpg`;
}
