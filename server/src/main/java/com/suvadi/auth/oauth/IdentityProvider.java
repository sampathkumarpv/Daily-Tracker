package com.suvadi.auth.oauth;

import com.suvadi.auth.model.OAuthProvider;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.core.user.OAuth2User;

/**
 * One sign-in provider (Zoho, Google, ...). Adding a provider means implementing this
 * (normally by extending {@link AbstractIdentityProvider}) and registering it as a Spring bean;
 * the registry, routes, security rules and sign-in buttons pick it up without further changes.
 */
public interface IdentityProvider {

    /** The stored provider this maps to, which decides the database column its subject is kept in. */
    OAuthProvider type();

    /** Registration id used in URLs, e.g. "zoho". Matches {@link OAuthProvider#id()}. */
    String id();

    /** Name shown on the sign-in button. */
    String label();

    /** True only when the provider has credentials configured. */
    boolean isEnabled();

    /** URL the browser opens to start sign-in with this provider. */
    default String startUrl() {
        return OAuthPaths.AUTHORIZE_BASE + "/" + id();
    }

    /** Spring OAuth2 client settings for this provider. Called only when {@link #isEnabled()}. */
    ClientRegistration registration();

    /** Turns the provider's user-info response into the normalized identity. */
    OAuthIdentity toIdentity(OAuth2User user);
}
