import { Role } from '../enums/role.enum';

export interface AppUser {
  id?: number;
  uid: string;
  email: string;
  displayName: string;
  firstName?: string | null;
  lastName?: string | null;
  role: Role;
  createdAt: string | null;
  phone: string | null;
  blocked: boolean;
  /** null or <=0 = unlimited  */
  maxActiveLoans: number | null;
  membershipExpiresAt: string | null;
}
