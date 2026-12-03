package com.suvadi.auth.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Slows down password guessing: after too many failed logins from one client,
 * further attempts are refused for a cool-off period.
 * Kept in memory on purpose; a restart clears it, which is acceptable for a single-owner app.
 */
@Component
public class LoginAttemptLimiter {

    private final int maxFailures;
    private final Duration lockoutDuration;
    private final Map<String, Attempts> attemptsByClient = new ConcurrentHashMap<>();

    public LoginAttemptLimiter(
            @Value("${suvadi.auth.max-login-failures:5}") int maxFailures,
            @Value("${suvadi.auth.lockout-minutes:15}") long lockoutMinutes) {
        this.maxFailures = maxFailures;
        this.lockoutDuration = Duration.ofMinutes(lockoutMinutes);
    }

    /** Throws if this client is currently locked out. */
    public void assertNotLocked(String clientKey) {
        Attempts attempts = attemptsByClient.get(clientKey);
        if (attempts != null && attempts.lockedUntil > System.currentTimeMillis()) {
            throw new AuthException(HttpStatus.TOO_MANY_REQUESTS,
                    "TOO_MANY_ATTEMPTS", "Too many failed sign-in attempts. Try again later.");
        }
    }

    public void recordFailure(String clientKey) {
        attemptsByClient.compute(clientKey, (key, current) -> {
            Attempts next = current == null ? new Attempts() : current;
            next.failures++;
            if (next.failures >= maxFailures) {
                next.lockedUntil = System.currentTimeMillis() + lockoutDuration.toMillis();
                next.failures = 0;
            }
            return next;
        });
    }

    public void recordSuccess(String clientKey) {
        attemptsByClient.remove(clientKey);
    }

    private static final class Attempts {
        int failures;
        long lockedUntil;
    }
}
