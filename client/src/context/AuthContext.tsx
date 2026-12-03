import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { authApi } from '../api/auth';
import type { AuthUser, SignInOption } from '../api/auth';
import { UNAUTHORIZED_EVENT } from '../api/client';
import { AuthContext } from './AuthContextValue';
import type { AuthPhase } from './AuthContextValue';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<AuthPhase>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [providers, setProviders] = useState<SignInOption[]>([]);
  const [statusAttempt, setStatusAttempt] = useState(0);

  // Decide on load whether to show first-time setup, or resume an existing session
  useEffect(() => {
    let cancelled = false;

    async function resolveInitialPhase() {
      setPhase('loading');
      try {
        const status = await authApi.getStatus();
        if (cancelled) return;
        setProviders(status.providers);
        if (status.setupRequired) {
          setPhase('setup');
          return;
        }
        const existing = await authApi.me().catch(() => null);
        if (cancelled) return;
        if (existing) {
          setUser(existing);
          setPhase('signed-in');
        } else {
          setPhase('signed-out');
        }
      } catch {
        if (!cancelled) setPhase('unreachable');
      }
    }

    resolveInitialPhase();
    return () => {
      cancelled = true;
    };
  }, [statusAttempt]);

  // Any app request that returns 401 means the session has expired; drop back to sign-in
  useEffect(() => {
    const handleExpired = () => {
      setUser(null);
      setPhase((current) => (current === 'signed-in' ? 'signed-out' : current));
    };
    window.addEventListener(UNAUTHORIZED_EVENT, handleExpired);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleExpired);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const signedIn = await authApi.login(email, password);
    setUser(signedIn);
    setPhase('signed-in');
  }, []);

  const setUpOwner = useCallback(async (email: string, password: string, displayName: string) => {
    const created = await authApi.setup(email, password, displayName);
    setUser(created);
    setPhase('signed-in');
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      // Leave the signed-in state even if the request failed; the cookie is cleared or expires anyway
      setUser(null);
      setPhase('signed-out');
    }
  }, []);

  const retryStatus = useCallback(() => setStatusAttempt((attempt) => attempt + 1), []);

  const value = useMemo(
    () => ({ phase, user, providers, signIn, setUpOwner, signOut, retryStatus }),
    [phase, user, providers, signIn, setUpOwner, signOut, retryStatus],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
