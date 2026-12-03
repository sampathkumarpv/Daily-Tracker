package com.suvadi.auth.oauth;

import com.suvadi.auth.model.AppUser;
import com.suvadi.auth.service.AuthException;
import com.suvadi.auth.service.JwtService;
import com.suvadi.auth.service.OAuthAccountService;
import com.suvadi.auth.web.SessionCookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Ends the OAuth round trip. Spring has already checked the state and exchanged the code;
 * these handlers decide whether the person is the owner and, if so, issue the same session
 * cookie that password sign-in does. The OAuth session is discarded so the app stays stateless.
 */
@Component
public class OAuthLoginHandlers implements AuthenticationSuccessHandler, AuthenticationFailureHandler {

    /** Reason code the sign-in screen shows when the provider flow failed outright. */
    static final String FAILED_CODE = "OAUTH_FAILED";

    private final OAuthAccountService accountService;
    private final OAuthProviderRegistry registry;
    private final JwtService jwtService;
    private final SessionCookie sessionCookie;
    private final OAuthProperties properties;

    public OAuthLoginHandlers(OAuthAccountService accountService, OAuthProviderRegistry registry,
                              JwtService jwtService, SessionCookie sessionCookie, OAuthProperties properties) {
        this.accountService = accountService;
        this.registry = registry;
        this.jwtService = jwtService;
        this.sessionCookie = sessionCookie;
        this.properties = properties;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        discardOAuthSession(request);

        if (!(authentication instanceof OAuth2AuthenticationToken token)) {
            redirectWithError(response, FAILED_CODE);
            return;
        }

        AppUser owner;
        try {
            IdentityProvider provider = registry.findEnabled(token.getAuthorizedClientRegistrationId())
                    .orElseThrow(() -> new AuthException(org.springframework.http.HttpStatus.BAD_REQUEST,
                            "PROVIDER_NOT_ENABLED", "That sign-in provider is not enabled."));
            OAuthIdentity identity = provider.toIdentity(token.getPrincipal());
            owner = accountService.resolveOwner(identity);
        } catch (AuthException refused) {
            redirectWithError(response, refused.getCode());
            return;
        }

        String sessionToken = jwtService.issue(owner.getId());
        response.addHeader(HttpHeaders.SET_COOKIE,
                sessionCookie.issue(sessionToken, jwtService.getSessionLength()).toString());
        response.sendRedirect(properties.publicUrl() + "/");
    }

    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response,
                                        AuthenticationException exception) throws IOException {
        discardOAuthSession(request);
        redirectWithError(response, FAILED_CODE);
    }

    /** The session only existed to carry the OAuth state; keeping it would leave a second login path open. */
    private static void discardOAuthSession(HttpServletRequest request) {
        var session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }

    private void redirectWithError(HttpServletResponse response, String code) throws IOException {
        response.sendRedirect(properties.publicUrl() + "/?authError=" + code);
    }
}
