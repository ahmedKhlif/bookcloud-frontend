import { Partner } from '../models/home-sections.models';

export interface PartnerUpsertRequestDto {
  name: string;
  tier: Partner['tier'];
  website: string;
  archived: boolean;
  logo?: File | null;
}
