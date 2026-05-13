import { AuthorItem } from './catalogue.model';

export interface AuthorDetail extends AuthorItem {
  bio?: string | null;
  country?: string | null;
  imageUrl?: string | null;
  createdAt?: string | null;
}

export type AdminAuthor = AuthorDetail;
