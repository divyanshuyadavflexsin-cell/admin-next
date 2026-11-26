export interface PermissionAction {
  name: string;
  is_checked: boolean;
}

/** One module of a role's permissions: the module switch and the actions under it. */
export interface PermissionModule {
  name: string;
  is_checked: boolean;
  permission: PermissionAction[];
}

export interface Role {
  id: number;
  name: string;
  /** The name of whoever created the role. */
  guard_name: string;
  created_at: string | null;
  permission: PermissionModule[];
}
