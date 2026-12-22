package com.employeemanagement.dto.employee;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * Lightweight { id, name } pair returned by every list-values dropdown endpoint.
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DropdownOption {
    private UUID   id;
    private String name;
}
