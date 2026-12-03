package com.suvadi.auth.security;

/** The signed-in owner, as seen by the rest of the app through the security context. */
public record SessionUser(Long id, String email, String displayName) {
}
