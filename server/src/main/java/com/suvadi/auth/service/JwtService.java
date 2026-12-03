package com.suvadi.auth.service;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Duration;
import java.util.Date;
import java.util.Optional;

/**
 * Issues and verifies the session JWT that the browser keeps in an HttpOnly cookie.
 */
@Service
public class JwtService {

    private static final Logger log = LoggerFactory.getLogger(JwtService.class);
    private static final int MIN_SECRET_BYTES = 32; // HS256 needs a 256-bit key
    private static final int GENERATED_SECRET_BYTES = 64;

    private final SecretKey key;
    private final Duration sessionLength;

    public JwtService(
            @Value("${suvadi.auth.jwt-secret:}") String configuredSecret,
            @Value("${suvadi.auth.session-hours:168}") long sessionHours) {
        this.key = resolveKey(configuredSecret);
        this.sessionLength = Duration.ofHours(sessionHours);
    }

    /** Creates a signed token for the given user id, valid for the configured session length. */
    public String issue(Long userId) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .issuedAt(new Date(now))
                .expiration(new Date(now + sessionLength.toMillis()))
                .signWith(key)
                .compact();
    }

    /** Returns the user id if the token is genuine and unexpired, otherwise empty. */
    public Optional<Long> verify(String token) {
        try {
            String subject = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload()
                    .getSubject();
            return Optional.of(Long.parseLong(subject));
        } catch (JwtException | IllegalArgumentException e) {
            // Covers bad signatures, expired tokens and malformed input alike
            return Optional.empty();
        }
    }

    public Duration getSessionLength() {
        return sessionLength;
    }

    private SecretKey resolveKey(String configuredSecret) {
        if (configuredSecret != null && !configuredSecret.isBlank()) {
            byte[] bytes = configuredSecret.getBytes(StandardCharsets.UTF_8);
            if (bytes.length < MIN_SECRET_BYTES) {
                throw new IllegalStateException(
                        "SUVADI_JWT_SECRET must be at least " + MIN_SECRET_BYTES + " bytes long");
            }
            return Keys.hmacShaKeyFor(bytes);
        }
        // No secret configured: use a random one so nothing can be forged. Sessions end on restart.
        byte[] random = new byte[GENERATED_SECRET_BYTES];
        new SecureRandom().nextBytes(random);
        log.warn("SUVADI_JWT_SECRET is not set; using a random per-start secret. "
                + "Login sessions will be invalidated on every restart.");
        return Keys.hmacShaKeyFor(random);
    }
}
