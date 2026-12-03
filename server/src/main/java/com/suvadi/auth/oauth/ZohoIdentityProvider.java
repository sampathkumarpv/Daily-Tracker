package com.suvadi.auth.oauth;

import com.suvadi.auth.model.OAuthProvider;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.core.AuthorizationGrantType;
import org.springframework.security.oauth2.core.ClientAuthenticationMethod;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * Zoho sign-in. Plain OAuth2 (not OpenID Connect) against the data centre named in
 * suvadi.auth.oauth.zoho.accounts-domain.
 */
@Component
public class ZohoIdentityProvider extends AbstractIdentityProvider {

    /** Read-only profile scope; Zoho's user-info endpoint returns name and email under it. */
    static final String SCOPE = "AaaServer.profile.READ";

    public ZohoIdentityProvider(OAuthProperties properties) {
        super(OAuthProvider.ZOHO, properties);
    }

    @Override
    public boolean isEnabled() {
        return properties.isZohoEnabled();
    }

    @Override
    protected ClientRegistration buildRegistration(String redirectUri) {
        OAuthProperties.Zoho zoho = properties.zoho();
        String domain = zoho.accountsDomain();
        return ClientRegistration.withRegistrationId(id())
                .clientId(zoho.clientId())
                .clientSecret(zoho.clientSecret())
                // Zoho's token endpoint takes the secret in the form body rather than as Basic auth
                .clientAuthenticationMethod(ClientAuthenticationMethod.CLIENT_SECRET_POST)
                .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                .redirectUri(redirectUri)
                .scope(SCOPE)
                .authorizationUri(domain + "/oauth/v2/auth")
                .tokenUri(domain + "/oauth/v2/token")
                .userInfoUri(domain + "/oauth/user/info")
                // Zoho's user-info response has no "sub"; ZUID is the stable user id
                .userNameAttributeName("ZUID")
                .clientName(label())
                .build();
    }

    /**
     * ZUID is the stable id, Email the address, and Display_Name (or First_Name + Last_Name) the name.
     * Zoho only issues accounts with verified email addresses, so the email is treated as verified.
     */
    @Override
    public OAuthIdentity toIdentity(OAuth2User user) {
        Map<String, Object> attributes = user.getAttributes();
        String subject = OAuthIdentity.text(attributes.get("ZUID"));
        String email = OAuthIdentity.normalizeEmail(OAuthIdentity.text(attributes.get("Email")));
        String name = OAuthIdentity.firstNonBlank(
                OAuthIdentity.text(attributes.get("Display_Name")),
                OAuthIdentity.join(OAuthIdentity.text(attributes.get("First_Name")),
                        OAuthIdentity.text(attributes.get("Last_Name"))),
                "Owner");
        return new OAuthIdentity(type(), subject, email, name);
    }
}
