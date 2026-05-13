import { Role } from '../enums/role.enum';

export interface AdminUserRow {
  uid: string;
  email: string | null;
  displayName: string | null;
  firstName: string | null;
  lastName: string | null;
  role: Role;
  blocked: boolean;
}
