package com.nssconnect.core.exception;

/** The credentials are valid but belong to a role that signs in through a different portal. */
public class WrongPortalException extends RuntimeException {
    private final String correctPortal;

    public WrongPortalException(String message, String correctPortal) {
        super(message);
        this.correctPortal = correctPortal;
    }

    public String getCorrectPortal() {
        return correctPortal;
    }
}
