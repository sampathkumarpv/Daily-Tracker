package com.suvadi.auth.model;

import java.util.Arrays;
import java.util.Optional;

/**
 * Identity providers the owner can sign in with. The id is the registration id used in URLs,
 * so it must stay in step with the client registration in application.yml.
 */
public enum OAuthProvider {
    GOOGLE("google", "Google"),
    ZOHO("zoho", "Zoho");

    private final String id;
    private final String label;

    OAuthProvider(String id, String label) {
        this.id = id;
        this.label = label;
    }

    public String id() { return id; }

    public String label() { return label; }

    public static Optional<OAuthProvider> fromId(String id) {
        return Arrays.stream(values()).filter(p -> p.id.equals(id)).findFirst();
    }
}
