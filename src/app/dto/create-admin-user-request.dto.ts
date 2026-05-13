import { Role } from '../enums/role.enum';

export interface CreateAdminUserRequestDto {
  email: string;
  password: string;
  firstName?: string | null;
  lastName?: string | null;
  displayName?: string | null;
  role: Role;
}
