import { Partner } from '../models/home-sections.models';

export interface PagedPartnersResponseDto {
  content: Partner[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
