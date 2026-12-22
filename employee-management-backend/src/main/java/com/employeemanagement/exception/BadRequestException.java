package com.employeemanagement.exception;

/**
 * Thrown when a request is structurally valid Bean-Validation-wise but still
 * meaningless — for example a PATCH body that supplies no field at all, or an
 * optional field supplied blank where blank is not an acceptable value.
 *
 * <p>Mapped to HTTP 400 Bad Request by {@link GlobalExceptionHandler}.
 */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
