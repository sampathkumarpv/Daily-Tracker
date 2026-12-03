package com.suvadi.auth.oauth;

import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;

/**
 * Used when no provider is configured. Spring's own in-memory repository rejects an empty list,
 * so the app would not start without OAuth credentials; this stands in with no registrations.
 */
final class EmptyClientRegistrationRepository implements ClientRegistrationRepository {

    static final ClientRegistrationRepository INSTANCE = new EmptyClientRegistrationRepository();

    private EmptyClientRegistrationRepository() {
    }

    @Override
    public ClientRegistration findByRegistrationId(String registrationId) {
        return null;
    }
}
