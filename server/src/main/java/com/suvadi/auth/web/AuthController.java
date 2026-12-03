package com.suvadi.auth.web;

import com.suvadi.auth.model.AppUser;
import com.suvadi.auth.oauth.OAuthProviderRegistry;
import com.suvadi.auth.security.SessionUser;
import com.suvadi.auth.service.AuthException;
import com.suvadi.auth.service.AuthService;
import com.suvadi.auth.service.JwtService;
import com.suvadi.auth.web.dto.AuthDtos.LoginRequest;
import com.suvadi.auth.web.dto.AuthDtos.ProfileResponse;
import com.suvadi.auth.web.dto.AuthDtos.SetupRequest;
import com.suvadi.auth.web.dto.AuthDtos.StatusResponse;
import com.suvadi.auth.web.dto.AuthDtos.UserResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

/**
 * Sign-in, first-time setup and sign-out for the owner account.
 */
@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;
    private final SessionCookie sessionCookie;
    private final OAuthProviderRegistry providerRegistry;

    public AuthController(AuthService authService, JwtService jwtService, SessionCookie sessionCookie,
                          OAuthProviderRegistry providerRegistry) {
        this.authService = authService;
        this.jwtService = jwtService;
        this.sessionCookie = sessionCookie;
        this.providerRegistry = providerRegistry;
    }

    /** Public: lets the login screen choose between setup and sign-in, and which providers to show. */
    @GetMapping("/status")
    public StatusResponse status() {
        return new StatusResponse(authService.isSetupRequired(), providerRegistry.signInOptions());
    }

    /** Creates the owner account (only while none exists) and signs it in. */
    @PostMapping("/setup")
    public ResponseEntity<UserResponse> setup(@RequestBody SetupRequest request) {
        AppUser user = authService.setup(request.email(), request.password(), request.displayName());
        return signedIn(user, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(@RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        AppUser user = authService.login(request.email(), request.password(), httpRequest.getRemoteAddr());
        return signedIn(user, HttpStatus.OK);
    }

    /** Clears the session cookie. The token itself stays valid until it expires; see the README. */
    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, sessionCookie.clear().toString())
                .build();
    }

    /** The signed-in owner. Unauthenticated calls are rejected by the security filter chain. */
    @GetMapping("/me")
    public UserResponse me() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        SessionUser user = (SessionUser) authentication.getPrincipal();
        return new UserResponse(user.id(), user.email(), user.displayName());
    }

    /** Read-only account details for the profile page. Requires a valid session. */
    @GetMapping("/profile")
    public ProfileResponse profile() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        SessionUser sessionUser = (SessionUser) authentication.getPrincipal();
        AppUser owner = authService.findById(sessionUser.id())
                .orElseThrow(() -> new AuthException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Sign in required."));
        return ProfileResponse.from(owner, providerRegistry.enabled());
    }

    private ResponseEntity<UserResponse> signedIn(AppUser user, HttpStatus status) {
        String token = jwtService.issue(user.getId());
        return ResponseEntity.status(status)
                .header(HttpHeaders.SET_COOKIE,
                        sessionCookie.issue(token, jwtService.getSessionLength()).toString())
                .body(UserResponse.from(user));
    }
}
