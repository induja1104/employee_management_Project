package com.employeemanagement.jooq.converter;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.jooq.Converter;
import org.jooq.JSONB;

import java.util.Map;

/**
 * jOOQ Forced Type converter: PostgreSQL JSONB ↔ {@code Map<String, Object>}.
 *
 * <p>Used for every JSONB column that holds an open JSON object:
 * <ul>
 *   <li>{@code departments.meta_data}</li>
 *   <li>{@code employees.meta_data}</li>
 * </ul>
 *
 * <p>The {@code from} direction receives an {@link org.jooq.JSONB} wrapper
 * from jOOQ and deserialises its JSON string into a {@code Map<String, Object>}
 * using Jackson. The {@code to} direction serialises the map back to a JSON
 * string and wraps it in {@link org.jooq.JSONB} so jOOQ passes it correctly
 * to the PostgreSQL JDBC driver.
 *
 * <p>Both directions handle {@code null} safely.
 */
public class JsonbToMapConverter implements Converter<JSONB, Map<String, Object>> {

    private static final long serialVersionUID = 1L;

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private static final TypeReference<Map<String, Object>> MAP_TYPE =
            new TypeReference<Map<String, Object>>() {};

    // -------------------------------------------------------------------------
    // Converter<JSONB, Map<String, Object>>
    // -------------------------------------------------------------------------

    /**
     * Converts a jOOQ {@link JSONB} wrapper into a {@code Map<String, Object>}.
     *
     * @param jsonb the JSONB value from the database; may be {@code null}
     * @return the deserialised map, or {@code null} if {@code jsonb} is null
     */
    @Override
    public Map<String, Object> from(JSONB jsonb) {
        if (jsonb == null) {
            return null;
        }
        try {
            String json = jsonb.data();
            if (json == null || json.isBlank()) {
                return null;
            }
            return MAPPER.readValue(json, MAP_TYPE);
        } catch (Exception e) {
            throw new RuntimeException(
                    "JsonbToMapConverter: failed to deserialise JSONB to Map — " + e.getMessage(), e);
        }
    }

    /**
     * Serialises a {@code Map<String, Object>} to a jOOQ {@link JSONB} wrapper.
     *
     * @param map the Java map to persist; may be {@code null}
     * @return a {@link JSONB} instance, or {@code null}
     */
    @Override
    public JSONB to(Map<String, Object> map) {
        if (map == null) {
            return null;
        }
        try {
            return JSONB.valueOf(MAPPER.writeValueAsString(map));
        } catch (Exception e) {
            throw new RuntimeException(
                    "JsonbToMapConverter: failed to serialise Map to JSONB — " + e.getMessage(), e);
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
    public Class<Map<String, Object>> toType() {
        return (Class<Map<String, Object>>) (Class<?>) Map.class;
    }
}
