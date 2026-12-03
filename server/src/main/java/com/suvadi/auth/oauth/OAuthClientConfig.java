package com.suvadi.auth.oauth;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.client.InMemoryOAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;

/**
 * Hands Spring Security's OAuth2 client the providers the registry has enabled.
 * Which providers exist, and how each one is set up, lives in the provider classes.
 */
@Configuration
@EnableConfigurationProperties(OAuthProperties.class)
public class OAuthClientConfig {

    @Bean
    public ClientRegistrationRepository clientRegistrationRepository(OAuthProviderRegistry registry) {
        return registry.clientRegistrations();
    }

    @Bean
    public OAuth2AuthorizedClientService authorizedClientService(ClientRegistrationRepository repository) {
        return new InMemoryOAuth2AuthorizedClientService(repository);
    }
}
