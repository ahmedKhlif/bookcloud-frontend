export enum Role {
  ADMIN = 'ADMIN',
  BIBLIOTHECAIRE = 'LIBRARIAN',
  USER = 'USER',
}

export function parseRole(value: string | null | undefined): Role {
  if (!value?.trim()) {
    return Role.USER;
  }
  const normalized = value.trim().toUpperCase();
  switch (normalized) {
    case Role.ADMIN:
      return Role.ADMIN;
    case Role.BIBLIOTHECAIRE:
      return Role.BIBLIOTHECAIRE;
    // Compat: documents sans accent / anciennes valeurs
    case 'BIBLIOTHECAIRE':
      return Role.BIBLIOTHECAIRE;
    case Role.USER:
      return Role.USER;
    default:
      return Role.USER;
  }
}

export function resolvePrimaryRole(
  ...roles: Array<Role | string | null | undefined>
): Role {
  const resolved = roles.map((role) =>
    parseRole(typeof role === 'string' ? role : role ?? undefined),
  );
  if (resolved.includes(Role.ADMIN)) {
    return Role.ADMIN;
  }
  if (resolved.includes(Role.BIBLIOTHECAIRE)) {
    return Role.BIBLIOTHECAIRE;
  }
  return Role.USER;
}
