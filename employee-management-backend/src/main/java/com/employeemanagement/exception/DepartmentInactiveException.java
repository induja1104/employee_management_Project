package com.employeemanagement.exception;

/**
 * Thrown when an edit is attempted against a department whose lifecycle state
 * forbids it — an inactive department cannot be edited until it is activated
 * again. Activation itself always remains legal via PATCH.
 *
 * <p>Mapped to HTTP 409 Conflict by {@link GlobalExceptionHandler}.
 */
public class DepartmentInactiveException extends RuntimeException {

    public DepartmentInactiveException(String message) {
        super(message);
    }
}
