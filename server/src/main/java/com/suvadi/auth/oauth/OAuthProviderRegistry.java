package com.suvadi.auth.oauth;

import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.registration.InMemoryClientRegistrationRepository;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

/**
 * The single place that knows which providers are usable. Every provider bean is collected here,
 * and only the ones with credentials take part in sign-in, buttons and token exchange.
 */
@Component
public class OAuthProviderRegistry {

    private final List<IdentityProvider> providers;

    public OAuthProviderRegistry(List<IdentityProvider> providers) {
        this.providers = providers;
    }

    public List<IdentityProvider> enabled() {
        return providers.stream().filter(IdentityProvider::isEnabled).toList();
    }

    public Optional<IdentityProvider> findEnabled(String id) {
        return enabled().stream().filter(p -> p.id().equals(id)).findFirst();
    }

    /** What the sign-in screen should offer: one button per enabled provider. */
    public List<SignInOption> signInOptions() {
        return enabled().stream()
                .map(p -> new SignInOption(p.id(), p.label(), p.startUrl()))
                .toList();
    }

    /** Spring's client repository for the enabled providers, or an empty one when none are enabled. */
    public ClientRegistrationRepository clientRegistrations() {
        List<ClientRegistration> registrations = enabled().stream()
                .map(IdentityProvider::registration)
                .toList();
        return registrations.isEmpty()
                ? EmptyClientRegistrationRepository.INSTANCE
                : new InMemoryClientRegistrationRepository(registrations);
    }
}
