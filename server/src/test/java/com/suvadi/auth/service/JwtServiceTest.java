package com.suvadi.auth.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private static final String SECRET = "test-secret-that-is-definitely-longer-than-32-bytes";

    @Test
    void issuedTokenVerifiesToTheSameUser() {
        JwtService jwt = new JwtService(SECRET, 24);

        String token = jwt.issue(42L);

        assertEquals(42L, jwt.verify(token).orElseThrow());
    }

    @Test
    void tokenSignedWithADifferentSecretIsRejected() {
        String forged = new JwtService(SECRET, 24).issue(1L);
        JwtService verifier = new JwtService("another-secret-that-is-also-long-enough-ok", 24);

        assertTrue(verifier.verify(forged).isEmpty());
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtService jwt = new JwtService(SECRET, 24);
        String token = jwt.issue(1L);
        // Flip the last character of the signature
        char last = token.charAt(token.length() - 1);
        String tampered = token.substring(0, token.length() - 1) + (last == 'A' ? 'B' : 'A');

        assertTrue(jwt.verify(tampered).isEmpty());
    }

    @Test
    void garbageInputIsRejectedWithoutThrowing() {
        JwtService jwt = new JwtService(SECRET, 24);

        assertTrue(jwt.verify("not-a-jwt").isEmpty());
        assertTrue(jwt.verify("").isEmpty());
    }

    @Test
    void shortConfiguredSecretFailsFast() {
        assertThrows(IllegalStateException.class, () -> new JwtService("too-short", 24));
    }

    @Test
    void missingSecretFallsBackToARandomOneThatStillWorks() {
        JwtService jwt = new JwtService("", 24);

        assertEquals(7L, jwt.verify(jwt.issue(7L)).orElseThrow());
    }
}
