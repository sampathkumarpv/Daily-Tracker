package com.suvadi.auth.web;

import com.suvadi.auth.model.AppUser;
import com.suvadi.auth.oauth.OAuthClientConfig;
import com.suvadi.auth.oauth.OAuthLoginHandlers;
import com.suvadi.auth.oauth.OAuthProviderRegistry;
import com.suvadi.auth.oauth.ZohoIdentityProvider;
import com.suvadi.auth.security.SecurityConfig;
import com.suvadi.auth.service.OAuthAccountService;
import com.suvadi.auth.security.SessionUser;
import com.suvadi.auth.service.AuthException;
import com.suvadi.auth.service.AuthService;
import com.suvadi.auth.service.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Duration;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AuthController.class)
@Import({SecurityConfig.class, SessionCookie.class, OAuthClientConfig.class, OAuthLoginHandlers.class,
        OAuthProviderRegistry.class, ZohoIdentityProvider.class})
class AuthControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockBean
    private AuthService authService;

    @MockBean
    private JwtService jwtService;

    @MockBean
    private OAuthAccountService oauthAccountService;

    @Test
    void statusIsPublicAndReportsWhetherSetupIsNeeded() throws Exception {
        when(authService.isSetupRequired()).thenReturn(true);

        mvc.perform(get("/api/v1/auth/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.setupRequired").value(true))
                .andExpect(jsonPath("$.providers").isArray());
    }

    @Test
    void appEndpointsRejectAnonymousRequestsWith401() throws Exception {
        mvc.perform(get("/api/v1/tasks"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"));
    }

    @Test
    void meRejectsAnonymousRequests() throws Exception {
        mvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void validSessionCookieAuthenticatesTheRequest() throws Exception {
        when(jwtService.verify("good-token")).thenReturn(Optional.of(1L));
        when(authService.findById(1L)).thenReturn(Optional.of(owner()));

        mvc.perform(get("/api/v1/auth/me").cookie(new jakarta.servlet.http.Cookie("suvadi_session", "good-token")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("owner@example.com"));
    }

    @Test
    void forgedOrExpiredCookieDoesNotAuthenticate() throws Exception {
        when(jwtService.verify(anyString())).thenReturn(Optional.empty());

        mvc.perform(get("/api/v1/auth/me").cookie(new jakarta.servlet.http.Cookie("suvadi_session", "forged")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginSetsAHardenedSessionCookie() throws Exception {
        when(authService.login(anyString(), anyString(), anyString())).thenReturn(owner());
        when(jwtService.issue(any())).thenReturn("new-token");
        when(jwtService.getSessionLength()).thenReturn(Duration.ofHours(1));

        mvc.perform(post("/api/v1/auth/login")
                        .contentType("application/json")
                        .content("{\"email\":\"owner@example.com\",\"password\":\"correct-horse\"}"))
                .andExpect(status().isOk())
                .andExpect(header().string("Set-Cookie", org.hamcrest.Matchers.containsString("suvadi_session=new-token")))
                .andExpect(header().string("Set-Cookie", org.hamcrest.Matchers.containsString("HttpOnly")))
                .andExpect(header().string("Set-Cookie", org.hamcrest.Matchers.containsString("SameSite=Lax")))
                .andExpect(jsonPath("$.email").value("owner@example.com"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void failedLoginReturnsAGenericError() throws Exception {
        when(authService.login(anyString(), anyString(), anyString()))
                .thenThrow(new AuthException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid email or password."));

        mvc.perform(post("/api/v1/auth/login")
                        .contentType("application/json")
                        .content("{\"email\":\"x@y.co\",\"password\":\"nope\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("INVALID_CREDENTIALS"));
    }

    @Test
    void logoutExpiresTheCookie() throws Exception {
        mvc.perform(post("/api/v1/auth/logout"))
                .andExpect(status().isNoContent())
                .andExpect(header().string("Set-Cookie", org.hamcrest.Matchers.containsString("Max-Age=0")));
    }

    @Test
    void meReturnsThePrincipalForAnAuthenticatedRequest() throws Exception {
        SessionUser principal = new SessionUser(1L, "owner@example.com", "Owner");

        mvc.perform(get("/api/v1/auth/me").with(authentication(
                        new UsernamePasswordAuthenticationToken(principal, null, AuthorityUtils.NO_AUTHORITIES))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayName").value("Owner"));
    }

    @Test
    void profileRequiresASession() throws Exception {
        mvc.perform(get("/api/v1/auth/profile"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void profileShowsTheOwnerAndWhetherPasswordIsSet() throws Exception {
        SessionUser principal = new SessionUser(1L, "owner@example.com", "Owner");
        when(authService.findById(1L)).thenReturn(Optional.of(owner()));

        mvc.perform(get("/api/v1/auth/profile").with(authentication(
                        new UsernamePasswordAuthenticationToken(principal, null, AuthorityUtils.NO_AUTHORITIES))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("owner@example.com"))
                .andExpect(jsonPath("$.displayName").value("Owner"))
                .andExpect(jsonPath("$.hasPassword").value(true))
                .andExpect(jsonPath("$.providers").isArray());
    }

    private static AppUser owner() {
        return AppUser.create("owner@example.com", "hash", "Owner");
    }
}
