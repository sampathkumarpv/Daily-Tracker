package com.suvadi.auth.oauth;

import com.suvadi.auth.model.OAuthProvider;
import org.springframework.security.oauth2.client.registration.ClientRegistration;

/**
 * Shared behaviour for every provider: id and label come from the enum, the sign-in and
 * callback URLs follow one pattern, and "enabled" means credentials are present.
 * Subclasses supply only what differs: the endpoints and how to read the user's attributes.
 */
public abstract class AbstractIdentityProvider implements IdentityProvider {

    private final OAuthProvider type;
    protected final OAuthProperties properties;

    protected AbstractIdentityProvider(OAuthProvider type, OAuthProperties properties) {
        this.type = type;
        this.properties = properties;
    }

    @Override
    public OAuthProvider type() {
        return type;
    }

    @Override
    public String id() {
        return type.id();
    }

    @Override
    public String label() {
        return type.label();
    }

    @Override
    public ClientRegistration registration() {
        return buildRegistration(callbackUri());
    }

    /** Redirect URI registered with the provider. It must match the provider console exactly. */
    protected String callbackUri() {
        return properties.publicUrl() + OAuthPaths.CALLBACK_BASE + "/" + id();
    }

    /** Provider-specific endpoints, scopes and attribute names. */
    protected abstract ClientRegistration buildRegistration(String redirectUri);
}
