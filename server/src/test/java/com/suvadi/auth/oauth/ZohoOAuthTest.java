package com.suvadi.auth.oauth;

import com.suvadi.auth.model.AppUser;
import com.suvadi.auth.model.OAuthProvider;
import com.suvadi.auth.repository.AppUserRepository;
import com.suvadi.auth.service.AuthException;
import com.suvadi.auth.service.JwtService;
import com.suvadi.auth.service.OAuthAccountService;
import com.suvadi.auth.web.SessionCookie;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** Zoho sign-in: endpoint wiring, identity mapping, owner matching and the success/failure handlers. */
class ZohoOAuthTest {

    private static final String DOMAIN = "https://accounts.zoho.in";

    private static OAuthProperties properties() {
        return new OAuthProperties("http://localhost:5173",
                new OAuthProperties.Zoho("zoho-client", "zoho-secret", DOMAIN));
    }

    private static OAuthProviderRegistry registry(OAuthProperties properties) {
        return new OAuthProviderRegistry(List.of(new ZohoIdentityProvider(properties)));
    }

    private static DefaultOAuth2User zohoUser(String zuid, String email, String displayName) {
        Map<String, Object> attributes = Map.of(
                "ZUID", zuid,
                "Email", email,
                "Display_Name", displayName);
        return new DefaultOAuth2User(AuthorityUtils.NO_AUTHORITIES, attributes, "ZUID");
    }

    private static OAuth2AuthenticationToken zohoToken(DefaultOAuth2User user) {
        return new OAuth2AuthenticationToken(user, user.getAuthorities(), OAuthProvider.ZOHO.id());
    }

    // ---- registration wiring ----

    @Test
    void zohoRegistrationUsesTheConfiguredDataCentreAndSecretInTheBody() {
        ClientRegistrationRepository repository = registry(properties()).clientRegistrations();

        ClientRegistration zoho = repository.findByRegistrationId("zoho");

        assertNotNull(zoho);
        assertEquals(DOMAIN + "/oauth/v2/auth", zoho.getProviderDetails().getAuthorizationUri());
        assertEquals(DOMAIN + "/oauth/v2/token", zoho.getProviderDetails().getTokenUri());
        assertEquals(DOMAIN + "/oauth/user/info", zoho.getProviderDetails().getUserInfoEndpoint().getUri());
        assertEquals("ZUID", zoho.getProviderDetails().getUserInfoEndpoint().getUserNameAttributeName());
        assertEquals("http://localhost:5173/api/v1/auth/oauth2/callback/zoho", zoho.getRedirectUri());
        assertEquals("/api/v1/auth/oauth2/authorize/zoho", new ZohoIdentityProvider(properties()).startUrl());
        assertTrue(zoho.getScopes().contains("AaaServer.profile.READ"));
        assertEquals("zoho-secret", zoho.getClientSecret());
    }

    @Test
    void zohoIsNotRegisteredWithoutCredentials() {
        OAuthProperties empty = new OAuthProperties("http://localhost:5173", null);

        ClientRegistrationRepository repository = registry(empty).clientRegistrations();

        assertNull(repository.findByRegistrationId("zoho"));
        assertTrue(registry(empty).signInOptions().isEmpty());
        assertFalse(empty.isZohoEnabled());
    }

    // ---- identity mapping ----

    @Test
    void zohoAttributesAreMappedToAnIdentity() {
        OAuthIdentity identity = new ZohoIdentityProvider(properties())
                .toIdentity(zohoUser("1001", "  Owner@Example.com ", "Sam P"));

        assertEquals(OAuthProvider.ZOHO, identity.provider());
        assertEquals("1001", identity.subject());
        assertEquals("owner@example.com", identity.email());
        assertEquals("Sam P", identity.displayName());
    }

    @Test
    void missingEmailMapsToNull() {
        DefaultOAuth2User user = new DefaultOAuth2User(AuthorityUtils.NO_AUTHORITIES,
                Map.of("ZUID", "1001"), "ZUID");

        assertNull(new ZohoIdentityProvider(properties()).toIdentity(user).email());
    }

    // ---- owner matching ----

    @Test
    void firstZohoSignInCreatesTheOwnerWhenNoAccountExists() {
        AppUserRepository repository = mock(AppUserRepository.class);
        when(repository.count()).thenReturn(0L);
        when(repository.save(any(AppUser.class))).thenAnswer(inv -> inv.getArgument(0));
        OAuthAccountService service = new OAuthAccountService(repository);

        AppUser owner = service.resolveOwner(new ZohoIdentityProvider(properties()).toIdentity(zohoUser("1001", "owner@example.com", "Sam")));

        assertEquals("1001", owner.subjectFor(OAuthProvider.ZOHO));
        assertFalse(owner.hasPassword(), "a provider-created owner has no password");
    }

    @Test
    void matchingEmailLinksZohoToAnExistingOwner() {
        AppUser owner = AppUser.create("owner@example.com", "hash", "Sam");
        AppUserRepository repository = mock(AppUserRepository.class);
        when(repository.count()).thenReturn(1L);
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(owner));
        when(repository.save(owner)).thenReturn(owner);
        OAuthAccountService service = new OAuthAccountService(repository);

        AppUser resolved = service.resolveOwner(new ZohoIdentityProvider(properties()).toIdentity(zohoUser("1001", "OWNER@example.com", "Sam")));

        assertSame(owner, resolved);
        assertEquals("1001", owner.subjectFor(OAuthProvider.ZOHO));
    }

    @Test
    void linkedZohoAccountSignsInEvenAfterAnEmailChange() {
        AppUser owner = AppUser.createFromProvider("owner@example.com", "Sam", OAuthProvider.ZOHO, "1001");
        AppUserRepository repository = mock(AppUserRepository.class);
        when(repository.count()).thenReturn(1L);
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(owner));
        OAuthAccountService service = new OAuthAccountService(repository);

        // Same Zoho id, but the email on the account has changed since linking
        AppUser resolved = service.resolveOwner(new ZohoIdentityProvider(properties()).toIdentity(zohoUser("1001", "new@example.com", "Sam")));

        assertSame(owner, resolved);
    }

    @Test
    void otherZohoAccountIsRefusedEvenWithTheOwnersEmail() {
        AppUser owner = AppUser.createFromProvider("owner@example.com", "Sam", OAuthProvider.ZOHO, "1001");
        AppUserRepository repository = mock(AppUserRepository.class);
        when(repository.count()).thenReturn(1L);
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(owner));
        OAuthAccountService service = new OAuthAccountService(repository);

        AuthException ex = assertThrows(AuthException.class, () ->
                service.resolveOwner(new ZohoIdentityProvider(properties()).toIdentity(zohoUser("9999", "owner@example.com", "Mallory"))));

        assertEquals("ACCOUNT_MISMATCH", ex.getCode());
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
    }

    @Test
    void unlinkedZohoAccountWithAnotherEmailIsNotTheOwner() {
        AppUser owner = AppUser.create("owner@example.com", "hash", "Sam");
        AppUserRepository repository = mock(AppUserRepository.class);
        when(repository.count()).thenReturn(1L);
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(owner));
        OAuthAccountService service = new OAuthAccountService(repository);

        AuthException ex = assertThrows(AuthException.class, () ->
                service.resolveOwner(new ZohoIdentityProvider(properties()).toIdentity(zohoUser("9999", "stranger@example.com", "Stranger"))));

        assertEquals("NOT_OWNER", ex.getCode());
        assertNull(owner.subjectFor(OAuthProvider.ZOHO), "a refused sign-in must not link anything");
    }

    @Test
    void zohoAccountWithoutAnEmailIsRefused() {
        AppUserRepository repository = mock(AppUserRepository.class);
        when(repository.count()).thenReturn(1L);
        OAuthAccountService service = new OAuthAccountService(repository);
        OAuthIdentity noEmail = new OAuthIdentity(OAuthProvider.ZOHO, "1001", null, "Sam");

        AuthException ex = assertThrows(AuthException.class, () -> service.resolveOwner(noEmail));

        assertEquals("PROVIDER_PROFILE_INCOMPLETE", ex.getCode());
    }

    // ---- handlers ----

    private OAuthLoginHandlers handlers(OAuthAccountService accounts, JwtService jwt) {
        return new OAuthLoginHandlers(accounts, registry(properties()), jwt, new SessionCookie(false), properties());
    }

    @Test
    void ownerSignInIssuesTheSessionCookieAndReturnsToTheApp() throws Exception {
        AppUser owner = AppUser.createFromProvider("owner@example.com", "Sam", OAuthProvider.ZOHO, "1001");
        OAuthAccountService accounts = mock(OAuthAccountService.class);
        when(accounts.resolveOwner(any())).thenReturn(owner);
        JwtService jwt = mock(JwtService.class);
        when(jwt.issue(any())).thenReturn("session-token");
        when(jwt.getSessionLength()).thenReturn(Duration.ofHours(1));

        MockHttpServletRequest request = new MockHttpServletRequest();
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockHttpSession oauthSession = (MockHttpSession) request.getSession(true);
        handlers(accounts, jwt).onAuthenticationSuccess(request, response,
                zohoToken(zohoUser("1001", "owner@example.com", "Sam")));

        assertEquals("http://localhost:5173/", response.getRedirectedUrl());
        assertTrue(response.getHeader(HttpHeaders.SET_COOKIE).contains("suvadi_session=session-token"));
        assertTrue(response.getHeader(HttpHeaders.SET_COOKIE).contains("HttpOnly"));
        assertTrue(oauthSession.isInvalid(), "the OAuth session must be discarded after sign-in");
    }

    @Test
    void refusedSignInSetsNoCookieAndReportsTheReason() throws Exception {
        OAuthAccountService accounts = mock(OAuthAccountService.class);
        when(accounts.resolveOwner(any())).thenThrow(
                new AuthException(HttpStatus.FORBIDDEN, "NOT_OWNER", "not the owner"));
        JwtService jwt = mock(JwtService.class);

        MockHttpServletResponse response = new MockHttpServletResponse();
        handlers(accounts, jwt).onAuthenticationSuccess(new MockHttpServletRequest(), response,
                zohoToken(zohoUser("9999", "stranger@example.com", "Stranger")));

        assertEquals("http://localhost:5173/?authError=NOT_OWNER", response.getRedirectedUrl());
        assertNull(response.getHeader(HttpHeaders.SET_COOKIE));
        verify(jwt, never()).issue(any());
    }

    @Test
    void providerFailureRedirectsWithAGenericCode() throws Exception {
        MockHttpServletResponse response = new MockHttpServletResponse();
        handlers(mock(OAuthAccountService.class), mock(JwtService.class)).onAuthenticationFailure(
                new MockHttpServletRequest(), response, new org.springframework.security.core.AuthenticationException("denied") {});

        assertEquals("http://localhost:5173/?authError=OAUTH_FAILED", response.getRedirectedUrl());
    }
}
