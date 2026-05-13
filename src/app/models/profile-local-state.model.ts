import { UserProfile } from './user-profile.model';

export interface ProfileActivityEntry {
  text: string;
  at: Date;
  tone: 'borrow' | 'return' | 'reserve' | 'review';
}

export interface ProfileStoredExtras {
  dateOfBirth?: string;
  bio?: string;
  address?: UserProfile['address'];
}
