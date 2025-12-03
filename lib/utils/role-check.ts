import type { UserRole } from "../types/api"

export function hasAccess(userRole: UserRole | undefined, allowedRoles: UserRole[]): boolean {
  if (!userRole) return false
  return allowedRoles.includes(userRole)
}

export const ROLE_PERMISSIONS = {
  // Admin has full access
  ADMIN: {
    canManageClients: true,
    canManageUsers: true,
    canManageProducts: true,
    canManageQuotations: true,
    canManageSubscriptions: true,
    canManageBilling: true,
    canManagePayments: true,
    canViewWallet: true,
    canViewProvisioning: true,
  },
  // Sales manages quotations
  SALES: {
    canManageClients: true,
    canManageUsers: false,
    canManageProducts: false,
    canManageQuotations: true,
    canManageSubscriptions: false,
    canManageBilling: false,
    canManagePayments: false,
    canViewWallet: false,
    canViewProvisioning: false,
  },
  // Finance manages billing and payments
  FINANCE: {
    canManageClients: false,
    canManageUsers: false,
    canManageProducts: false,
    canManageQuotations: false,
    canManageSubscriptions: false,
    canManageBilling: true,
    canManagePayments: true,
    canViewWallet: true,
    canViewProvisioning: false,
  },
  // Client views their own data
  CLIENT: {
    canManageClients: false,
    canManageUsers: false,
    canManageProducts: false,
    canManageQuotations: false,
    canManageSubscriptions: false,
    canManageBilling: false,
    canManagePayments: false,
    canViewWallet: true,
    canViewProvisioning: false,
  },
}

export function getPermissions(role: UserRole) {
  return ROLE_PERMISSIONS[role]
}
