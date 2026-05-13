import { OfferType } from '../models/offer.model';

export interface CreateOfferRequestDto {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  type: OfferType;
  startDate?: string | null;
  endDate?: string | null;
  active: boolean;
  relatedBookIds?: number[] | null;
  categoryIds?: number[] | null;
}
