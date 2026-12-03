package com.suvadi.auth.service;

import com.suvadi.auth.model.AppUser;
import com.suvadi.auth.repository.AppUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AuthServiceTest {

    private static final String PASSWORD = "correct-horse-battery";

    private AppUserRepository repository;
    private BCryptPasswordEncoder encoder;
    private LoginAttemptLimiter limiter;
    private AuthService service;

    @BeforeEach
    void setUp() {
        repository = mock(AppUserRepository.class);
        encoder = new BCryptPasswordEncoder(4); // low cost keeps the tests fast
        limiter = new LoginAttemptLimiter(3, 15);
        service = new AuthService(repository, encoder, limiter);
    }

    @Test
    void setupCreatesTheOwnerWhenNoAccountExists() {
        when(repository.count()).thenReturn(0L);
        when(repository.save(any(AppUser.class))).thenAnswer(inv -> inv.getArgument(0));

        AppUser user = service.setup("  Owner@Example.COM ", PASSWORD, "Owner");

        assertEquals("owner@example.com", user.getEmail());
        assertNotEquals(PASSWORD, user.getPasswordHash(), "password must be stored hashed");
        assertTrue(encoder.matches(PASSWORD, user.getPasswordHash()));
    }

    @Test
    void setupIsRefusedOnceAnAccountExists() {
        when(repository.count()).thenReturn(1L);

        AuthException ex = assertThrows(AuthException.class,
                () -> service.setup("a@b.co", PASSWORD, "Owner"));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(repository, never()).save(any());
    }

    @Test
    void shortPasswordIsRejected() {
        when(repository.count()).thenReturn(0L);

        AuthException ex = assertThrows(AuthException.class,
                () -> service.setup("a@b.co", "short", "Owner"));

        assertEquals("WEAK_PASSWORD", ex.getCode());
    }

    @Test
    void invalidEmailIsRejected() {
        when(repository.count()).thenReturn(0L);

        AuthException ex = assertThrows(AuthException.class,
                () -> service.setup("not-an-email", PASSWORD, "Owner"));

        assertEquals("INVALID_EMAIL", ex.getCode());
    }

    @Test
    void loginSucceedsWithCorrectCredentials() {
        AppUser owner = storedOwner();
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(owner));

        AppUser signedIn = service.login("OWNER@example.com", PASSWORD, "client-1");

        assertSame(owner, signedIn);
    }

    @Test
    void wrongPasswordAndUnknownEmailGiveTheSameError() {
        AppUser owner = storedOwner();
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(owner));

        AuthException wrongPassword = assertThrows(AuthException.class,
                () -> service.login("owner@example.com", "wrong-password-here", "client-2"));
        AuthException unknownEmail = assertThrows(AuthException.class,
                () -> service.login("someone@else.com", PASSWORD, "client-3"));

        assertEquals(wrongPassword.getCode(), unknownEmail.getCode());
        assertEquals(wrongPassword.getMessage(), unknownEmail.getMessage());
        assertEquals(HttpStatus.UNAUTHORIZED, unknownEmail.getStatus());
    }

    @Test
    void repeatedFailuresLockTheClientOut() {
        AppUser owner = storedOwner();
        when(repository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(owner));

        for (int i = 0; i < 3; i++) {
            assertThrows(AuthException.class,
                    () -> service.login("owner@example.com", "wrong-password-here", "attacker"));
        }

        // Even the right password is refused while the client is locked out
        AuthException locked = assertThrows(AuthException.class,
                () -> service.login("owner@example.com", PASSWORD, "attacker"));
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, locked.getStatus());

        // Other clients are unaffected
        assertSame(owner, service.login("owner@example.com", PASSWORD, "someone-else"));
    }

    private AppUser storedOwner() {
        return AppUser.create("owner@example.com", encoder.encode(PASSWORD), "Owner");
    }
}
