import { createContext, useContext, useMemo, type ReactNode } from "react";

export type SessionUser = { id: string; email: string; displayName: string };
type AuthContextValue = { user: SessionUser | null; isAuthenticated: boolean; status: "unconfigured" | "signed-in" };
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Intentionally no token reads or backend login until the migration phase is approved.
  const value = useMemo<AuthContextValue>(() => ({ user: null, isAuthenticated: false, status: "unconfigured" }), []);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
