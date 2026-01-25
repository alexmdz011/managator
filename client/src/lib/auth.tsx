import { createContext, useContext, ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export interface ImpersonationInfo {
  isImpersonating: boolean;
  impersonatorId: number;
  impersonatorName: string;
  impersonatorEmail: string;
}

export interface AuthUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  phone?: string;
  avatarUrl?: string;
  impersonation?: ImpersonationInfo | null;
  enabledModules?: string[];
  mustChangePassword?: boolean;
  activeSystemId?: number | null;
  activeSystemName?: string | null;
  organizationName?: string | null;
  trialEndsAt?: Date | null;
  planType?: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refetch: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery<AuthUser | null>({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const response = await fetch("/api/auth/me", {
        credentials: "include",
      });
      if (!response.ok) {
        if (response.status === 401) return null;
        throw new Error("Failed to fetch user");
      }
      return response.json();
    },
    retry: false,
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const login = async (email: string, password: string, rememberMe: boolean = false): Promise<AuthUser> => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, rememberMe }),
      credentials: "include",
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Login failed");
    }
    
    const userData = await response.json();
    queryClient.setQueryData(["auth", "me"], userData);
    return userData;
  };

  const logout = async (): Promise<void> => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    queryClient.setQueryData(["auth", "me"], null);
    queryClient.invalidateQueries({ queryKey: ["auth"] });
  };

  const refetch = async (): Promise<void> => {
    await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
  };

  return (
    <AuthContext.Provider value={{ user: user ?? null, isLoading, login, logout, refetch }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function useRequireAuth(allowedRoles?: string[]) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return { user: null, isLoading: true, isAllowed: false };
  if (!user) return { user: null, isLoading: false, isAllowed: false };
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return { user, isLoading: false, isAllowed: false };
  }
  
  return { user, isLoading: false, isAllowed: true };
}
