import { createContext } from 'react';
import type { AuthUser, SignInOption } from '../api/auth';

/**
 * Where the browser is in the sign-in flow. `unreachable` means the server could not be
 * asked at all, which is different from being signed out and gets its own message.
 */
export type AuthPhase = 'loading' | 'unreachable' | 'setup' | 'signed-out' | 'signed-in';

export interface AuthContextValue {
  phase: AuthPhase;
  user: AuthUser | null;
  /** Sign-in providers the server has enabled, shown as buttons on the sign-in screen. */
  providers: SignInOption[];
  signIn: (email: string, password: string) => Promise<void>;
  setUpOwner: (email: string, password: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;
  retryStatus: () => void;
}

// Kept apart from the provider component so that file exports only components (fast refresh)
export const AuthContext = createContext<AuthContextValue | null>(null);
