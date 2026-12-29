import { createContext, useContext, useMemo, type ReactNode } from "react";

export type AppRole = "leader" | "vice" | "treasurer" | "guest";
type RoleContextValue = { role: AppRole; hasRole: (...roles: AppRole[]) => boolean };
const RoleContext = createContext<RoleContextValue | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
  // Placeholder only. Production role must always be verified by the backend.
  const value = useMemo<RoleContextValue>(() => ({ role: "guest", hasRole: (...roles) => roles.includes("guest") }), []);
  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) throw new Error("useRole must be used inside RoleProvider");
  return context;
}
