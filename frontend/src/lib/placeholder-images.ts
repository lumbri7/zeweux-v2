// This file is now obsolete as mock data has been removed.
// Image URLs should come from a CMS or backend via the functions in `src/lib/api.ts`.

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  mobileImageUrl?: string;
  imageHint: string;
};

export const PlaceHolderImages: ImagePlaceholder[] = [];
