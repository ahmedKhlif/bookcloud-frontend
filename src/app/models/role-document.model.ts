import { Role } from '../enums';

/** Role metadata used by the roles service. */
export interface RoleDocument {
  label: string;
  permissions: string[];
}

/** Effective role after applying defaults/fallbacks */
export interface EffectiveRole {
  id: Role;
  label: string;
  permissions: string[];
}
