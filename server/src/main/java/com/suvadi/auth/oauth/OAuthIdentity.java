package com.suvadi.auth.oauth;

import com.suvadi.auth.model.OAuthProvider;

import java.util.Locale;

/**
 * The facts a provider vouches for about the person who just signed in. Each
 * {@link IdentityProvider} produces one of these, so the rest of the app never sees provider-specific attributes.
 */
public record OAuthIdentity(OAuthProvider provider, String subject, String email, String displayName) {

    /** Lower-cased and trimmed, so comparison with the stored owner email is case-insensitive. */
    public static String normalizeEmail(String email) {
        return email == null || email.isBlank() ? null : email.trim().toLowerCase(Locale.ROOT);
    }

    /** Trimmed string form of a user-info value, or null when absent or blank. */
    public static String text(Object value) {
        if (value == null) return null;
        String trimmed = value.toString().trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    /** First value that is not null, returning null when none is. */
    public static String firstNonBlank(String... values) {
        for (String value : values) {
            if (value != null && !value.isBlank()) return value;
        }
        return null;
    }

    /** Joins first and last name, skipping whichever is missing. */
    public static String join(String first, String last) {
        String head = text(first);
        String tail = text(last);
        if (head == null) return tail;
        if (tail == null) return head;
        return head + " " + tail;
    }
}
