import { createContext, useContext } from "react";

export type SessionUser = { id: string; email: string | null };

// Filled by the single auth listener in the root route.
export const SessionContext = createContext<SessionUser | null>(null);

export function useSessionUser(): SessionUser | null {
  return useContext(SessionContext);
}
