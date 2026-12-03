import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { AuthField } from './AuthField';
import { ProviderSignInButtons } from './ProviderSignInButtons';
import { authStyles } from './authStyles';
import { clearProviderErrorFromUrl, describeApiError, readProviderErrorFromUrl } from './authMessages';

const MIN_PASSWORD_LENGTH = 8; // mirrors the server rule so the hint is accurate before submitting

export function AuthScreen() {
  const { phase, providers, signIn, setUpOwner, retryStatus } = useAuth();
  const isSetup = phase === 'setup';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  // A refused provider sign-in comes back as ?authError=...; show it, then clear it from the URL.
  // Reading is pure, so StrictMode's double render shows the same message both times.
  const [error, setError] = useState<string | null>(() => readProviderErrorFromUrl());
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    clearProviderErrorFromUrl();
  }, []);

  if (phase === 'unreachable') {
    return (
      <div name="auth-screen" style={authStyles.page}>
        <div name="auth-card" style={authStyles.card}>
          <h1 style={authStyles.title}>Suvadi</h1>
          <p style={authStyles.lead}>Could not reach the server. Make sure it is running, then try again.</p>
          <button type="button" onClick={retryStatus} style={authStyles.primaryButton}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError(null);

    if (isSetup && password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      if (isSetup) {
        await setUpOwner(email, password, displayName);
      } else {
        await signIn(email, password);
      }
    } catch (submitError) {
      setError(describeApiError(submitError));
      // Clear the password after a failed attempt; the browser should not keep re-sending it
      setPassword('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div name="auth-screen" style={authStyles.page}>
      <div name="auth-card" style={authStyles.card}>
        <h1 style={authStyles.title}>Suvadi</h1>
        <p style={authStyles.lead}>
          {isSetup
            ? 'Create the owner account for this Suvadi. Your existing data stays with it.'
            : 'Sign in to continue.'}
        </p>

        <ProviderSignInButtons providers={providers} prefix={isSetup ? 'Create owner with' : 'Sign in with'} />

        {providers.length > 0 && (
          <div name="auth-divider" style={authStyles.divider}>
            <span style={authStyles.dividerLine} />
            <span>or use a password</span>
            <span style={authStyles.dividerLine} />
          </div>
        )}

        <form name="auth-password-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {isSetup && (
            <AuthField
              label="Your name"
              name="displayName"
              value={displayName}
              onChange={setDisplayName}
              autoComplete="name"
              required
              maxLength={100}
            />
          )}

          <AuthField
            label="Email"
            name="email"
            type="email"
            value={email}
            onChange={setEmail}
            autoComplete="username"
            required
          />

          <AuthField
            label="Password"
            name="password"
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete={isSetup ? 'new-password' : 'current-password'}
            required
            hint={isSetup ? `At least ${MIN_PASSWORD_LENGTH} characters.` : undefined}
          />

          {error && (
            <p role="alert" name="auth-error" style={authStyles.error}>
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting} style={authStyles.primaryButton}>
            {submitting ? 'Please wait…' : isSetup ? 'Create account' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
