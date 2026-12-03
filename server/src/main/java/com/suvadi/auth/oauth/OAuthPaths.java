package com.suvadi.auth.oauth;

/**
 * URL layout for the OAuth flow. Everything sits under /api/v1/auth so the Vite proxy forwards it
 * and the security rules cover it with the other auth endpoints.
 */
public final class OAuthPaths {

    /** Browser starts sign-in here, e.g. /api/v1/auth/oauth2/authorize/google */
    public static final String AUTHORIZE_BASE = "/api/v1/auth/oauth2/authorize";

    /** Provider redirects back here, e.g. /api/v1/auth/oauth2/callback/google */
    public static final String CALLBACK_BASE = "/api/v1/auth/oauth2/callback";

    /** Registered with each provider as the redirect URI, relative to publicUrl. */
    public static final String CALLBACK_PATTERN = CALLBACK_BASE + "/*";

    private OAuthPaths() {
    }
}
