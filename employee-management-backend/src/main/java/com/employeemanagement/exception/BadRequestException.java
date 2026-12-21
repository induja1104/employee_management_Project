package com.employeemanagement.exception;

/**
 * Thrown when a request passes Bean Validation shape checks but still carries
 * semantically invalid content that can only be detected in the handler layer
 * (for example a whitespace-only {@code name} on a PATCH body, where the field
 * itself is optional and therefore cannot carry {@code @NotBlank}).
 *
 * <p>Mapped to {@code 400 Bad Request} by {@link GlobalExceptionHandler}.
 */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
