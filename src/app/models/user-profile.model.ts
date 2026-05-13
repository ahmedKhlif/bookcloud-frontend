import { Role } from '../enums';

export type CatalogueView = 'grid' | 'list';
export type ThemeMode = 'dark' | 'light';

export interface UserPreferences {
  language: 'en' | 'fr';
  theme: ThemeMode;
  notifications: boolean;
  emailAlerts: boolean;
  emailWhenAvailable: boolean;
  emailDueReminder: boolean;
  pushNotifications: boolean;
  catalogueView: CatalogueView;
}

export interface UserAddress {
  street?: string;
  city?: string;
  country?: string;
  zip?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  firstName: string;
  lastName: string;
  photoURL: string;
  role: Role;
  memberCardId: string;
  activeLoans: number;
  returnedTotal: number;
  reservations: number;
  finesDue: number;
  createdAt: string | null;
  preferences: UserPreferences;

  phone?: string;
  dateOfBirth?: string;
  bio?: string;
  address?: UserAddress;
}
