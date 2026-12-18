package com.nssconnect.core.exception;

/** Thrown when an external dependency (e.g. the AI provider) is not configured or not reachable. */
public class ServiceUnavailableException extends RuntimeException {
    public ServiceUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }

    public ServiceUnavailableException(String message) {
        super(message);
    }
}
