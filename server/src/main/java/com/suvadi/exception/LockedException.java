package com.suvadi.exception;

/** Thrown when a change is attempted on a locked notebook or notecard. Mapped to HTTP 423 (Locked). */
public class LockedException extends RuntimeException {
    public LockedException(String message) {
        super(message);
    }
}
