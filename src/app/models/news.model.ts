export type NewsType = 'ANNOUNCEMENT' | 'EVENT' | 'TIP';

export interface NewsDto {
  id: string;
  title: string;
  content: string;
  type: NewsType;
  imageUrl: string | null;
  createdAt: string | null;
  active: boolean;
}
