package com.employeemanagement.jooq.converter;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.jooq.Converter;
import org.jooq.JSONB;

import java.util.List;
import java.util.UUID;

/**
 * jOOQ Forced Type converter: PostgreSQL JSONB ↔ {@code List<UUID>}.
 *
 * <p>Used for:
 * <ul>
 *   <li>{@code employees.skill_ids} — a JSONB array of UUID strings,
 *       e.g. {@code ["3fa85f64-5717-4562-b3fc-2c963f66afa6", ...]}</li>
 * </ul>
 *
 * <p>The {@code from} direction receives a jOOQ {@link JSONB} wrapper and
 * deserialises its JSON array into a {@code List<UUID>}. Jackson handles UUID
 * string parsing automatically via its built-in UUID deserialiser.
 *
 * <p>The {@code to} direction serialises the list back to a JSON array string
 * wrapped in {@link JSONB}.
 *
 * <p>Both directions handle {@code null} safely.
 */
public class JsonbToUuidListConverter implements Converter<JSONB, List<UUID>> {

    private static final long serialVersionUID = 1L;

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private static final TypeReference<List<UUID>> UUID_LIST_TYPE =
            new TypeReference<List<UUID>>() {};

    // -------------------------------------------------------------------------
    // Converter<JSONB, List<UUID>>
    // -------------------------------------------------------------------------

    /**
     * Converts a jOOQ {@link JSONB} wrapper containing a JSON UUID array
     * into a {@code List<UUID>}.
     *
     * @param jsonb the JSONB value from the database; may be {@code null}
     * @return the deserialised list, or {@code null} if {@code jsonb} is null
     */
    @Override
    public List<UUID> from(JSONB jsonb) {
        if (jsonb == null) {
            return null;
        }
        try {
            String json = jsonb.data();
            if (json == null || json.isBlank()) {
                return null;
            }
            return MAPPER.readValue(json, UUID_LIST_TYPE);
        } catch (Exception e) {
            throw new RuntimeException(
                    "JsonbToUuidListConverter: failed to deserialise JSONB to List<UUID> — " + e.getMessage(), e);
        }
    }

    /**
     * Serialises a {@code List<UUID>} to a jOOQ {@link JSONB} wrapper.
     *
     * @param uuids the list to persist; may be {@code null}
     * @return a {@link JSONB} instance, or {@code null}
     */
    @Override
    public JSONB to(List<UUID> uuids) {
        if (uuids == null) {
            return null;
        }
        try {
            return JSONB.valueOf(MAPPER.writeValueAsString(uuids));
        } catch (Exception e) {
            throw new RuntimeException(
                    "JsonbToUuidListConverter: failed to serialise List<UUID> to JSONB — " + e.getMessage(), e);
        }
    }

    // -------------------------------------------------------------------------
    // Type tokens
    // -------------------------------------------------------------------------

    @Override
    public Class<JSONB> fromType() {
        return JSONB.class;
    }

    @SuppressWarnings("unchecked")
    @Override
    public Class<List<UUID>> toType() {
        return (Class<List<UUID>>) (Class<?>) List.class;
    }
}
