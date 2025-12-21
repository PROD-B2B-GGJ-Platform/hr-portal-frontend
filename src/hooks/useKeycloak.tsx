import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import Keycloak from 'keycloak-js';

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

interface KeycloakContextType {
  keycloak: Keycloak | null;
  user: KeycloakUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: () => void;
  logout: () => void;
  refreshToken: () => Promise<boolean>;
  hasRole: (role: string) => boolean;
  getToken: () => string | undefined;
}

const KeycloakContext = createContext<KeycloakContextType | null>(null);

interface KeycloakProviderProps {
  children: ReactNode;
}

export function KeycloakProvider({ children }: KeycloakProviderProps) {
  const [keycloak, setKeycloak] = useState<Keycloak | null>(null);
  const [user, setUser] = useState<KeycloakUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize Keycloak
  useEffect(() => {
    const initKeycloak = async () => {
      try {
        // Create new Keycloak instance (not singleton)
        const kc = new Keycloak({
          url: 'http://localhost:8088',
          realm: 'techcorp',
          clientId: 'gograbjob-platform',
        });

        // Simple initialization - no auto-redirect
        const authenticated = await kc.init({
          checkLoginIframe: false,
          pkceMethod: 'S256',
        });

        console.log('Keycloak initialized, authenticated:', authenticated);

        if (authenticated && kc.tokenParsed) {
          const token = kc.tokenParsed as any;
          const parsedUser: KeycloakUser = {
            id: token.sub || '',
            email: token.email || '',
            firstName: token.given_name || '',
            lastName: token.family_name || '',
            fullName: token.name || `${token.given_name || ''} ${token.family_name || ''}`.trim(),
            employeeId: token.employee_id || '',
            department: token.department || '',
            jobTitle: token.job_title || '',
            roles: token.realm_access?.roles || [],
            tenantId: token.tenant_id || 'techcorp',
          };

          console.log('User logged in:', parsedUser);
          setUser(parsedUser);
          setIsAuthenticated(true);

          // Set up token refresh
          kc.onTokenExpired = () => {
            console.log('Token expired, refreshing...');
            kc?.updateToken(30).catch(() => {
              console.error('Token refresh failed');
              kc?.logout();
            });
          };
        }

        setKeycloak(kc);
        setIsLoading(false);
      } catch (err: any) {
        console.error('Keycloak init error:', err);
        setError(err?.message || 'Authentication failed');
        setIsLoading(false);
      }
    };

    initKeycloak();
  }, []);

  // Login function
  const login = useCallback(() => {
    keycloak?.login({
      redirectUri: window.location.origin + '/',
    });
  }, [keycloak]);

  // Logout function
  const logout = useCallback(() => {
    keycloak?.logout({
      redirectUri: window.location.origin + '/',
    });
  }, [keycloak]);

  // Refresh token
  const refreshToken = useCallback(async (): Promise<boolean> => {
    if (!keycloak) return false;
    try {
      const refreshed = await keycloak.updateToken(30);
      if (refreshed && keycloak.tokenParsed) {
        const token = keycloak.tokenParsed as any;
        setUser({
          id: token.sub || '',
          email: token.email || '',
          firstName: token.given_name || '',
          lastName: token.family_name || '',
          fullName: token.name || '',
          employeeId: token.employee_id || '',
          department: token.department || '',
          jobTitle: token.job_title || '',
          roles: token.realm_access?.roles || [],
          tenantId: token.tenant_id || 'techcorp',
        });
      }
      return true;
    } catch {
      return false;
    }
  }, [keycloak]);

  // Check role
  const hasRole = useCallback((role: string): boolean => {
    if (!user) return false;
    return user.roles.includes(role) || user.roles.includes('TENANT_SUPER_ADMIN');
  }, [user]);

  // Get current token
  const getToken = useCallback((): string | undefined => {
    return keycloak?.token;
  }, [keycloak]);

  const value: KeycloakContextType = {
    keycloak,
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    refreshToken,
    hasRole,
    getToken,
  };

  return (
    <KeycloakContext.Provider value={value}>
      {children}
    </KeycloakContext.Provider>
  );
}

// Hook to use Keycloak context
export function useKeycloak(): KeycloakContextType {
  const context = useContext(KeycloakContext);
  if (!context) {
    throw new Error('useKeycloak must be used within a KeycloakProvider');
  }
  return context;
}

// Higher-order component for protected routes
interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string;
  fallback?: ReactNode;
}

export function ProtectedRoute({ children, requiredRole, fallback }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, hasRole, login } = useKeycloak();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (fallback) return <>{fallback}</>;
    
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-gray-900 text-white">
        <h1 className="text-2xl font-bold">Authentication Required</h1>
        <p className="text-gray-400">Please sign in to access this page.</p>
        <button
          onClick={login}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Sign In
        </button>
      </div>
    );
  }

  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-gray-900 text-white">
        <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
        <p className="text-gray-400">You don't have permission to access this page.</p>
      </div>
    );
  }

  return <>{children}</>;
}

export default useKeycloak;
