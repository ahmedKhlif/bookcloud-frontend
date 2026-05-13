export type OfferType = 'BOOK' | 'EVENT' | 'CATEGORY' | 'PERSONALIZED';

export interface OfferDto {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  type: OfferType;
  startDate: string | null;
  endDate: string | null;
  active: boolean;
  expired: boolean;
  personalized: boolean;
  relatedBookIds: string[] | null;
  categoryIds: string[] | null;
}
