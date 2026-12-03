import { isAxiosError } from 'axios';
import type { ApiErrorBody } from '../../api/auth';

/** Query parameter the server adds when a provider sign-in is refused, e.g. ?authError=NOT_OWNER */
const AUTH_ERROR_PARAM = 'authError';

/** Human wording for each reason code the server can send back after a provider sign-in. */
const PROVIDER_ERROR_MESSAGES: Record<string, string> = {
  NOT_OWNER: 'That account is not the owner of this Suvadi.',
  ACCOUNT_MISMATCH: 'That account is not linked to this Suvadi owner.',
  PROVIDER_PROFILE_INCOMPLETE: 'The provider did not share an email address for this account.',
  PROVIDER_NOT_ENABLED: 'That sign-in option is not enabled.',
  OAUTH_FAILED: 'Sign-in did not complete. Please try again.',
};

/** Message for a provider reason code, or a generic one for codes this screen does not know. */
export function describeProviderError(code: string): string {
  return PROVIDER_ERROR_MESSAGES[code] ?? 'Sign-in did not complete. Please try again.';
}

/** The server's readable message from an API error, with fallbacks for network failures. */
export function describeApiError(error: unknown): string {
  if (isAxiosError<ApiErrorBody>(error)) {
    if (error.response?.data?.message) return error.response.data.message;
    if (!error.response) return 'Could not reach the server. Check that it is running.';
    // Server errors such as a 500 carry no readable message, so show the status to make them traceable
    return `The request failed (HTTP ${error.response.status}). Please try again.`;
  }
  return 'Something went wrong. Please try again.';
}

/** Reads a provider error the server left in the URL. Pure: safe to call during render. */
export function readProviderErrorFromUrl(): string | null {
  const code = new URL(window.location.href).searchParams.get(AUTH_ERROR_PARAM);
  return code ? describeProviderError(code) : null;
}

/** Removes the provider error from the URL so a refresh does not show it again. */
export function clearProviderErrorFromUrl(): void {
  const url = new URL(window.location.href);
  if (!url.searchParams.has(AUTH_ERROR_PARAM)) return;
  url.searchParams.delete(AUTH_ERROR_PARAM);
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
}
