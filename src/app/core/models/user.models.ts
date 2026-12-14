export enum UserRole {
  Admin        = 'Admin',
  Doctor       = 'Doctor',
  Receptionist = 'Receptionist',
  Patient      = 'Patient',
  SuperAdmin   = 'SuperAdmin',
}

export interface UserListItemDto {
  id:        string;
  email:     string;
  firstName: string;
  lastName:  string;
  role:      UserRole;
  isActive:  boolean;
  createdAt: string;
  /** Platform view only (SuperAdmin) — the clinic the user belongs to. */
  tenantName?: string | null;
}
