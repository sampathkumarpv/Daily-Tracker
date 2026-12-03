package com.suvadi.auth.model;

import jakarta.persistence.*;

/**
 * The single owner account of this database. Passwords are stored only as BCrypt hashes,
 * and an owner created through a provider has no password at all.
 */
@Entity
@Table(name = "\"AppUser\"")
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(name = "\"passwordHash\"", length = 100)
    private String passwordHash;

    @Column(name = "\"displayName\"", nullable = false, length = 100)
    private String displayName;

    @Column(name = "\"googleSubject\"", unique = true)
    private String googleSubject;

    @Column(name = "\"zohoSubject\"", unique = true)
    private String zohoSubject;

    @Column(name = "\"createdAt\"", nullable = false)
    private Long createdAt;

    public AppUser() {
    }

    public static AppUser create(String email, String passwordHash, String displayName) {
        AppUser user = new AppUser();
        user.email = email;
        user.passwordHash = passwordHash;
        user.displayName = displayName;
        user.createdAt = System.currentTimeMillis();
        return user;
    }

    /** Creates the owner from a verified provider identity, without a password. */
    public static AppUser createFromProvider(String email, String displayName, OAuthProvider provider, String subject) {
        AppUser user = create(email, null, displayName);
        user.linkSubject(provider, subject);
        return user;
    }

    public void linkSubject(OAuthProvider provider, String subject) {
        switch (provider) {
            case GOOGLE -> this.googleSubject = subject;
            case ZOHO -> this.zohoSubject = subject;
        }
    }

    /** The subject this account has linked for the provider, or null if not linked yet. */
    public String subjectFor(OAuthProvider provider) {
        return switch (provider) {
            case GOOGLE -> googleSubject;
            case ZOHO -> zohoSubject;
        };
    }

    public boolean hasPassword() {
        return passwordHash != null;
    }

    public Long getId() { return id; }

    public String getEmail() { return email; }

    public String getPasswordHash() { return passwordHash; }

    public String getDisplayName() { return displayName; }

    public Long getCreatedAt() { return createdAt; }
}
