package com.suvadi.auth.web;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;

/**
 * Builds the session cookie. HttpOnly keeps the token away from page scripts; SameSite=Lax
 * stops the browser from sending it on cross-site POSTs, which is what makes CSRF tokens unnecessary.
 */
@Component
public class SessionCookie {

    public static final String NAME = "suvadi_session";

    private final boolean secure;

    public SessionCookie(@Value("${suvadi.auth.cookie-secure:false}") boolean secure) {
        this.secure = secure;
    }

    public ResponseCookie issue(String token, Duration maxAge) {
        return base(token).maxAge(maxAge).build();
    }

    /** A cookie with the same name and an immediate expiry, so the browser drops it. */
    public ResponseCookie clear() {
        return base("").maxAge(Duration.ZERO).build();
    }

    private ResponseCookie.ResponseCookieBuilder base(String value) {
        return ResponseCookie.from(NAME, value)
                .httpOnly(true)
                .secure(secure)
                .sameSite("Lax")
                .path("/");
    }
}
