package com.employeemanagement.exception;

/**
 * Thrown when one or more UUID references supplied in a request body do not
 * resolve to an existing record in the referenced lookup table.
 *
 * <p>Mapped to HTTP 400 Bad Request by {@link GlobalExceptionHandler}.
 */
public class InvalidReferenceException extends RuntimeException {

    public InvalidReferenceException(String message) {
        super(message);
    }
}
