import type { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { LoadingScreen } from '../ui/LoadingScreen';
import { AuthScreen } from './AuthScreen';

/**
 * Renders the app only for a signed-in browser. Mounting the app is what starts its data
 * loading and reminder stream, so nothing reaches the server before a session exists.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const { phase } = useAuth();

  if (phase === 'loading') {
    return <LoadingScreen />;
  }
  if (phase === 'signed-in') {
    return <>{children}</>;
  }
  return <AuthScreen />;
}
