import { AdminRole, AdminPermission } from '../types';

export const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  admin: [
    'MANAGE_USERS',
    'VERIFY_USERS',
    'MANAGE_SKILLS',
    'MODERATE_CONTENT',
    'MANAGE_CLASSES',
    'RESOLVE_DISPUTES',
    'MANAGE_CREDITS',
    'CREDIT_ADJUSTMENT',
    'MANAGE_CHALLENGES',
    'MODERATE_REVIEWS',
    'MANAGE_REPORTS',
    'MANAGE_SUPPORT',
    'MANAGE_ANNOUNCEMENTS',
    'MANAGE_SETTINGS',
    'VIEW_AUDIT_LOGS',
    'VIEW_SYSTEM_HEALTH',
  ],
};

export const ADMIN_ROLE_DETAILS: Record<
  AdminRole,
  { label: string; description: string; badgeColor: string; bgBadge: string }
> = {
  admin: {
    label: 'Platform Administrator',
    description: 'Authorized governance, safety triage, credit economy management, content approval, and system administration.',
    badgeColor: 'text-indigo-700 dark:text-indigo-400 border-indigo-300 bg-indigo-50 dark:bg-indigo-950/40',
    bgBadge: 'bg-indigo-600 text-white',
  },
};

export function isAdminUser(role?: string, adminRole?: AdminRole): boolean {
  return role === 'admin' || adminRole === 'admin';
}

export function getEffectiveAdminRole(role?: string, adminRole?: AdminRole): AdminRole | null {
  if (role === 'admin' || adminRole === 'admin') return 'admin';
  return null;
}

export function hasPermission(
  adminRole: AdminRole | null | undefined,
  permission: AdminPermission
): boolean {
  if (!adminRole) return false;
  const permissions = ROLE_PERMISSIONS[adminRole];
  return permissions ? permissions.includes(permission) : false;
}

export function canAccessRoute(adminRole: AdminRole | null | undefined, _route: string): boolean {
  return adminRole === 'admin';
}
