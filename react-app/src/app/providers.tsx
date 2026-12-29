import type { ReactNode } from "react";
import { AuthProvider } from "../contexts/AuthContext";
import { RoleProvider } from "../contexts/RoleContext";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <RoleProvider>{children}</RoleProvider>
    </AuthProvider>
  );
}
