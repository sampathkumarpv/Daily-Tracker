package com.suvadi.auth.service;

import com.suvadi.auth.model.AppUser;
import com.suvadi.auth.repository.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Owner account setup and sign-in. The database holds exactly one owner, so registration
 * is a one-time setup step that closes as soon as that account exists.
 */
@Service
@Transactional
public class AuthService {

    static final int MIN_PASSWORD_LENGTH = 8;
    // BCrypt only uses the first 72 bytes; refusing longer passwords avoids a silent truncation
    static final int MAX_PASSWORD_BYTES = 72;
    static final int MAX_EMAIL_LENGTH = 255;
    static final int MAX_DISPLAY_NAME_LENGTH = 100;

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final LoginAttemptLimiter loginAttemptLimiter;
    // Checked against when the email is unknown, so both failure paths take the same BCrypt time
    private final String decoyHash;

    public AuthService(AppUserRepository userRepository, PasswordEncoder passwordEncoder,
                       LoginAttemptLimiter loginAttemptLimiter) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.loginAttemptLimiter = loginAttemptLimiter;
        this.decoyHash = passwordEncoder.encode(java.util.UUID.randomUUID().toString());
    }

    /** True until the owner account has been created. */
    @Transactional(readOnly = true)
    public boolean isSetupRequired() {
        return userRepository.count() == 0;
    }

    /** Creates the owner account. Only allowed while no account exists. */
    public AppUser setup(String email, String password, String displayName) {
        if (!isSetupRequired()) {
            throw new AuthException(HttpStatus.CONFLICT, "SETUP_COMPLETE",
                    "This app is already set up. Sign in instead.");
        }
        String normalizedEmail = normalizeEmail(email);
        validatePassword(password);
        String name = validateDisplayName(displayName);

        return userRepository.save(AppUser.create(
                normalizedEmail, passwordEncoder.encode(password), name));
    }

    /**
     * Checks credentials. The same generic failure is returned for an unknown email and a
     * wrong password, so the response never reveals which emails exist.
     */
    @Transactional(readOnly = true)
    public AppUser login(String email, String password, String clientKey) {
        loginAttemptLimiter.assertNotLocked(clientKey);

        Optional<AppUser> user = userRepository.findFirstByOrderByIdAsc()
                .filter(candidate -> candidate.getEmail().equals(normalizeEmailLoosely(email)));
        // An owner created through a provider has no password; treat that like a wrong password
        String hashToCheck = user.filter(AppUser::hasPassword).map(AppUser::getPasswordHash).orElse(decoyHash);
        boolean passwordMatches = passwordEncoder.matches(password == null ? "" : password, hashToCheck);

        if (user.isEmpty() || !user.get().hasPassword() || !passwordMatches) {
            loginAttemptLimiter.recordFailure(clientKey);
            throw invalidCredentials();
        }
        loginAttemptLimiter.recordSuccess(clientKey);
        return user.get();
    }

    /** Looks up the owner by id, used when a session token is verified. */
    @Transactional(readOnly = true)
    public Optional<AppUser> findById(Long id) {
        return userRepository.findById(id);
    }

    static AuthException invalidCredentials() {
        return new AuthException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS",
                "Invalid email or password.");
    }

    private static String normalizeEmail(String email) {
        String normalized = normalizeEmailLoosely(email);
        if (normalized == null || normalized.isEmpty() || normalized.length() > MAX_EMAIL_LENGTH
                || !EMAIL_PATTERN.matcher(normalized).matches()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "INVALID_EMAIL", "Enter a valid email address.");
        }
        return normalized;
    }

    /** Trims and lower-cases without validating, so login can reject bad input uniformly. */
    private static String normalizeEmailLoosely(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }

    private static void validatePassword(String password) {
        if (password == null || password.length() < MIN_PASSWORD_LENGTH) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "WEAK_PASSWORD",
                    "Password must be at least " + MIN_PASSWORD_LENGTH + " characters.");
        }
        if (password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > MAX_PASSWORD_BYTES) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "PASSWORD_TOO_LONG",
                    "Password must be at most " + MAX_PASSWORD_BYTES + " bytes.");
        }
    }

    private static String validateDisplayName(String displayName) {
        String name = displayName == null ? "" : displayName.trim();
        if (name.isEmpty() || name.length() > MAX_DISPLAY_NAME_LENGTH) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "INVALID_NAME",
                    "Enter a name up to " + MAX_DISPLAY_NAME_LENGTH + " characters.");
        }
        return name;
    }
}
