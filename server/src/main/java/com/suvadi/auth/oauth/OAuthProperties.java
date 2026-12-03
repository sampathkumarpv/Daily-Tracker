package com.suvadi.auth.oauth;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.Objects;

/**
 * Provider settings from suvadi.auth.oauth.*. A provider is enabled only when its client id
 * is set, so the app runs with or without it.
 *
 * publicUrl is the address the browser uses for the app (the Vite dev server in development).
 * The OAuth callback comes back to it, so it must match the redirect URI registered with Zoho.
 */
@ConfigurationProperties(prefix = "suvadi.auth.oauth")
public record OAuthProperties(String publicUrl, Zoho zoho) {

    public OAuthProperties {
        publicUrl = publicUrl == null || publicUrl.isBlank() ? "http://localhost:5173" : stripTrailingSlash(publicUrl);
        zoho = zoho == null ? new Zoho("", "", "") : zoho;
    }

    /**
     * accountsDomain depends on the Zoho data centre the account lives in,
     * e.g. https://accounts.zoho.com, https://accounts.zoho.in or https://accounts.zoho.eu.
     */
    public record Zoho(String clientId, String clientSecret, String accountsDomain) {
        public Zoho {
            clientId = clientId == null ? "" : clientId;
            clientSecret = clientSecret == null ? "" : clientSecret;
            accountsDomain = accountsDomain == null || accountsDomain.isBlank()
                    ? "https://accounts.zoho.com" : stripTrailingSlash(accountsDomain);
        }
    }

    public boolean isZohoEnabled() {
        return !zoho.clientId().isBlank() && !zoho.clientSecret().isBlank();
    }

    private static String stripTrailingSlash(String url) {
        return Objects.requireNonNull(url).endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
