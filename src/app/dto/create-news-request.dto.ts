import { NewsType } from '../models/news.model';

export interface CreateNewsRequestDto {
  title: string;
  content: string;
  type: NewsType;
  imageUrl?: string | null;
  active: boolean;
}
