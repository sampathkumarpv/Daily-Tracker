import { useContext } from 'react';
import { AuthContext } from '../context/AuthContextValue';
import type { AuthContextValue } from '../context/AuthContextValue';

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
