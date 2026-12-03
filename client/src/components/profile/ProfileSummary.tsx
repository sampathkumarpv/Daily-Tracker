import { useEffect, useState } from 'react';
import { C, FONTS, rem } from '../../theme';
import { authApi } from '../../api/auth';
import type { AuthProfile } from '../../api/auth';
import { describeApiError } from '../auth/authMessages';

/**
 * Compact, read-only account details for the sidebar. Small text, no overlay:
 * the rest of the app stays fully visible while it is shown.
 */
export function ProfileSummary() {
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    authApi
      .profile()
      .then((loaded) => {
        if (!cancelled) setProfile(loaded);
      })
      .catch((loadError: unknown) => {
        // Full error goes to the console so the exact response can be inspected
        console.error('Profile failed to load:', loadError);
        if (!cancelled) setError(describeApiError(loadError));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return <p name="profile-summary" role="alert" style={styles.error}>{error}</p>;
  }
  if (!profile) {
    return <p name="profile-summary" style={styles.muted}>Loading…</p>;
  }

  return (
    <div name="profile-summary" style={styles.block}>
      <Line label="Name" value={profile.displayName} />
      <Line label="Email" value={profile.email} />
      <Line label="Since" value={formatDate(profile.createdAt)} />
      <Line label="Password" value={profile.hasPassword ? 'Set' : 'Not set'} />
      {profile.providers.map((provider) => (
        <Line
          key={provider.id}
          label={provider.label}
          value={provider.linked ? 'Linked' : 'Not linked'}
        />
      ))}
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div name="profile-summary-line" style={styles.line}>
      <span style={styles.label}>{label}</span>
      <span style={styles.value}>{value}</span>
    </div>
  );
}

function formatDate(epochMillis: number): string {
  return new Date(epochMillis).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

const styles = {
  block: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: rem(3),
    padding: `${rem(6)} ${rem(4)}`,
    fontFamily: FONTS.ui,
    fontSize: rem(11),
  },
  line: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: rem(6),
  },
  label: {
    color: C.pencil,
  },
  value: {
    color: C.inkSoft,
    textAlign: 'right' as const,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
    maxWidth: rem(110),
  },
  muted: {
    margin: 0,
    fontSize: rem(11),
    color: C.pencil,
  },
  error: {
    margin: 0,
    fontSize: rem(11),
    color: C.coral,
  },
};
