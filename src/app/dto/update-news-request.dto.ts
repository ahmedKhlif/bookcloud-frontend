import { NewsType } from '../models/news.model';

export interface UpdateNewsRequestDto {
  title?: string | null;
  content?: string | null;
  type?: NewsType | null;
  imageUrl?: string | null;
  active?: boolean | null;
}
