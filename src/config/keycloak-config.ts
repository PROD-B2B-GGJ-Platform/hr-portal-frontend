/**
 * GoGrabJob B2B Platform - Keycloak SSO Configuration
 * Reference: PLATFORM_NORTH_STAR.md Section 5.4 (Keycloak Realm Configuration)
 * 
 * This configuration is shared across all frontend applications.
 * Copy this file to each frontend's src/config/ directory.
 */

export const keycloakConfig = {
  // Keycloak Server
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8088',
  realm: 'techcorp',
  clientId: 'gograbjob-platform',
  
  // SSO Settings
  onLoad: 'check-sso' as const,
  checkLoginIframe: false,
  silentCheckSsoRedirectUri: typeof window !== 'undefined' 
    ? `${window.location.origin}/silent-check-sso.html` 
    : undefined,
  
  // Token Settings
  minValidity: 30, // Refresh token if less than 30 seconds remaining
  
  // Redirect URIs per portal (must match Keycloak client config)
  redirectUris: {
    recruiterPortal: 'http://localhost:3023',
    hrPortal: 'http://localhost:3024',
    employeePortal: 'http://localhost:3025',
    analyticsPortal: 'http://localhost:3007',
    aiInterviewUI: 'http://localhost:3008',
    operationsPortal: 'http://localhost:3028',
    infrastructureManager: 'http://localhost:9999',
  }
};

/**
 * User roles from Keycloak
 * Reference: PLATFORM_NORTH_STAR.md Section 5.1 (Role Hierarchy)
 */
export const UserRoles = {
  TENANT_SUPER_ADMIN: 'TENANT_SUPER_ADMIN',
  HR_ADMIN: 'HR_ADMIN',
  HR_RECRUITER: 'HR_RECRUITER',
  HR_OPS: 'HR_OPS',
  HR_ANALYST: 'HR_ANALYST',
  DEPT_MANAGER: 'DEPT_MANAGER',
  EMPLOYEE: 'EMPLOYEE',
} as const;

export type UserRole = typeof UserRoles[keyof typeof UserRoles];

/**
 * Check if user has required role
 */
export function hasRole(userRoles: string[], requiredRole: UserRole): boolean {
  // Super admin has all roles
  if (userRoles.includes(UserRoles.TENANT_SUPER_ADMIN)) {
    return true;
  }
  
  // HR Admin has all HR roles
  if (userRoles.includes(UserRoles.HR_ADMIN) && 
      [UserRoles.HR_RECRUITER, UserRoles.HR_OPS, UserRoles.HR_ANALYST].includes(requiredRole)) {
    return true;
  }
  
  return userRoles.includes(requiredRole);
}

/**
 * Check if user can access specific portal
 */
export function canAccessPortal(userRoles: string[], portal: string): boolean {
  const portalAccess: Record<string, UserRole[]> = {
    'hr-portal': [UserRoles.HR_ADMIN, UserRoles.HR_RECRUITER, UserRoles.HR_OPS, UserRoles.HR_ANALYST],
    'employee-portal': [UserRoles.EMPLOYEE], // All authenticated users
    'recruiter-portal': [UserRoles.HR_ADMIN, UserRoles.HR_RECRUITER],
    'analytics-portal': [UserRoles.HR_ADMIN, UserRoles.HR_ANALYST, UserRoles.DEPT_MANAGER],
    'operations-portal': [UserRoles.HR_ADMIN, UserRoles.HR_OPS, UserRoles.DEPT_MANAGER],
    'admin-tool': [UserRoles.TENANT_SUPER_ADMIN],
  };
  
  const allowedRoles = portalAccess[portal];
  if (!allowedRoles) return false;
  
  // Tenant super admin can access everything
  if (userRoles.includes(UserRoles.TENANT_SUPER_ADMIN)) return true;
  
  // Employee portal is accessible to all authenticated users
  if (portal === 'employee-portal') return true;
  
  return allowedRoles.some(role => userRoles.includes(role));
}

/**
 * Extract user info from Keycloak token
 */
export interface KeycloakUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  employeeId: string;
  department: string;
  jobTitle: string;
  roles: string[];
  tenantId: string;
}

export function parseKeycloakToken(token: any): KeycloakUser {
  return {
    id: token.sub,
    email: token.email,
    firstName: token.given_name || '',
    lastName: token.family_name || '',
    fullName: token.name || `${token.given_name} ${token.family_name}`,
    employeeId: token.employee_id || '',
    department: token.department || '',
    jobTitle: token.job_title || '',
    roles: token.realm_access?.roles || [],
    tenantId: token.tenant_id || 'techcorp',
  };
}

