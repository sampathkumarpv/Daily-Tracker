package com.suvadi.auth.service;

import org.springframework.http.HttpStatus;

/**
 * Auth failure that carries its own HTTP status, so the controller advice can map it
 * without guessing from the message text.
 */
public class AuthException extends RuntimeException {

    private final HttpStatus status;
    private final String code;

    public AuthException(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public HttpStatus getStatus() { return status; }

    public String getCode() { return code; }
}
