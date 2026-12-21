package com.employeemanagement.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Integration tests for PATCH /api/departments/{id}.
 *
 * <p>Runs against the dedicated test database (profile "test") with the
 * Liquibase schema applied. Every test creates its own department with a
 * UUID-suffixed name so repeated runs cannot collide with the case-insensitive
 * unique index on name.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DepartmentPatchApiIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    // ── Helpers ───────────────────────────────────────────────────────────────

    private JsonNode createDepartment(String name, String description,
                                      String location, Boolean isActive) throws Exception {
        ObjectNode body = objectMapper.createObjectNode();
        body.put("name", name);
        if (description != null) body.put("description", description);
        if (location != null)    body.put("location", location);
        if (isActive != null)    body.put("isActive", isActive);

        MvcResult result = mockMvc.perform(post("/departments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body.toString()))
                .andExpect(status().isCreated())
                .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    private MvcResult doPatch(String id, String jsonBody) throws Exception {
        MockHttpServletRequestBuilder request = patch("/departments/{id}", id);
        if (jsonBody != null) {
            request = request.contentType(MediaType.APPLICATION_JSON).content(jsonBody);
        }
        return mockMvc.perform(request).andReturn();
    }

    private JsonNode patchOk(String id, String jsonBody) throws Exception {
        MvcResult result = doPatch(id, jsonBody);
        assertThat(result.getResponse().getStatus()).isEqualTo(200);
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    private JsonNode getById(String id) throws Exception {
        MvcResult result = mockMvc.perform(get("/departments/{id}", id))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    private String unique(String prefix) {
        return prefix + "-" + UUID.randomUUID();
    }

    // ── Name patching ─────────────────────────────────────────────────────────

    @Test
    void patchNameOnly_updatesNameAndLeavesEveryOtherFieldUntouched() throws Exception {
        String originalName = unique("Patch Engineering");
        JsonNode created = createDepartment(originalName,
                "Original description", "Original location", false);

        String newName = unique("Patch Engineering Renamed");
        JsonNode patched = patchOk(created.get("id").asText(),
                objectMapper.createObjectNode().put("name", newName).toString());

        assertThat(patched.get("id").asText()).isEqualTo(created.get("id").asText());
        assertThat(patched.get("departmentCode").asText())
                .isEqualTo(created.get("departmentCode").asText());
        assertThat(patched.get("name").asText()).isEqualTo(newName);
        assertThat(patched.get("active").asBoolean()).isFalse();
        assertThat(patched.get("updatedOn").isNull()).isFalse();

        JsonNode fetched = getById(created.get("id").asText());
        assertThat(fetched.get("name").asText()).isEqualTo(newName);
        assertThat(fetched.get("description").asText()).isEqualTo("Original description");
        assertThat(fetched.get("location").asText()).isEqualTo("Original location");
        assertThat(fetched.get("active").asBoolean()).isFalse();
        assertThat(fetched.get("departmentCode").asText())
                .isEqualTo(created.get("departmentCode").asText());
    }

    @Test
    void patchName_isTrimmedBeforePersisting() throws Exception {
        JsonNode created = createDepartment(unique("Patch Trim"), null, null, null);

        String padded = "  " + unique("Patched Trimmed") + "  ";
        JsonNode patched = patchOk(created.get("id").asText(),
                objectMapper.createObjectNode().put("name", padded).toString());

        assertThat(patched.get("name").asText()).isEqualTo(padded.trim());
    }

    // ── meta_data patching ────────────────────────────────────────────────────

    @Test
    void patchDescriptionOnly_keepsStoredLocation() throws Exception {
        JsonNode created = createDepartment(unique("Patch Desc"),
                "Old description", "HQ Floor 3", null);

        patchOk(created.get("id").asText(),
                objectMapper.createObjectNode().put("description", "New description").toString());

        JsonNode fetched = getById(created.get("id").asText());
        assertThat(fetched.get("description").asText()).isEqualTo("New description");
        assertThat(fetched.get("location").asText()).isEqualTo("HQ Floor 3");
        assertThat(fetched.get("name").asText()).isEqualTo(created.get("name").asText());
    }

    @Test
    void patchLocationOnly_keepsStoredDescription() throws Exception {
        JsonNode created = createDepartment(unique("Patch Loc"),
                "Kept description", "Old location", null);

        patchOk(created.get("id").asText(),
                objectMapper.createObjectNode().put("location", "New location").toString());

        JsonNode fetched = getById(created.get("id").asText());
        assertThat(fetched.get("location").asText()).isEqualTo("New location");
        assertThat(fetched.get("description").asText()).isEqualTo("Kept description");
    }

    @Test
    void patchBlankDescription_clearsDescriptionButKeepsLocation() throws Exception {
        JsonNode created = createDepartment(unique("Patch Clear Desc"),
                "Vanishing description", "Kept location", null);

        patchOk(created.get("id").asText(),
                objectMapper.createObjectNode().put("description", "   ").toString());

        JsonNode fetched = getById(created.get("id").asText());
        assertThat(fetched.has("description")).isFalse();
        assertThat(fetched.get("location").asText()).isEqualTo("Kept location");
    }

    // ── isActive patching ─────────────────────────────────────────────────────

    @Test
    void patchIsActive_flipsFlagWithoutTouchingNameOrMeta() throws Exception {
        JsonNode created = createDepartment(unique("Patch Flag"),
                "Description stays", "Location stays", false);

        JsonNode patched = patchOk(created.get("id").asText(),
                objectMapper.createObjectNode().put("isActive", true).toString());

        assertThat(patched.get("active").asBoolean()).isTrue();

        JsonNode fetched = getById(created.get("id").asText());
        assertThat(fetched.get("active").asBoolean()).isTrue();
        assertThat(fetched.get("name").asText()).isEqualTo(created.get("name").asText());
        assertThat(fetched.get("description").asText()).isEqualTo("Description stays");
        assertThat(fetched.get("location").asText()).isEqualTo("Location stays");
    }

    // ── No-op handling ────────────────────────────────────────────────────────

    @Test
    void patchWithSameValues_writesNothingAndKeepsUpdatedOn() throws Exception {
        JsonNode created = createDepartment(unique("Patch Noop"),
                "Description", "Location", true);

        // Real change first, so updatedOn moves away from the insert timestamp.
        String renamed = unique("Patch Noop Renamed");
        JsonNode afterChange = patchOk(created.get("id").asText(),
                objectMapper.createObjectNode().put("name", renamed).toString());

        // No-op patches: same name again, same flag again, and an empty body.
        JsonNode noopName = patchOk(created.get("id").asText(),
                objectMapper.createObjectNode().put("name", renamed).toString());
        JsonNode noopFlag = patchOk(created.get("id").asText(),
                objectMapper.createObjectNode().put("isActive", true).toString());
        JsonNode noopEmpty = patchOk(created.get("id").asText(), "{}");

        assertThat(noopName.get("updatedOn").asText())
                .isEqualTo(afterChange.get("updatedOn").asText());
        assertThat(noopFlag.get("updatedOn").asText())
                .isEqualTo(afterChange.get("updatedOn").asText());
        assertThat(noopEmpty.get("updatedOn").asText())
                .isEqualTo(afterChange.get("updatedOn").asText());
        assertThat(noopEmpty.get("name").asText()).isEqualTo(renamed);
        assertThat(noopEmpty.get("departmentCode").asText())
                .isEqualTo(created.get("departmentCode").asText());
    }

    @Test
    void patchEmptyBody_returnsCurrentRowUnchanged() throws Exception {
        JsonNode created = createDepartment(unique("Patch EmptyBody"),
                "Description", "Location", null);

        JsonNode patched = patchOk(created.get("id").asText(), "{}");

        assertThat(patched.get("id").asText()).isEqualTo(created.get("id").asText());
        assertThat(patched.get("name").asText()).isEqualTo(created.get("name").asText());
        assertThat(patched.get("departmentCode").asText())
                .isEqualTo(created.get("departmentCode").asText());
        assertThat(patched.get("active").asBoolean()).isTrue();
    }

    // ── Error paths ───────────────────────────────────────────────────────────

    @Test
    void patchDuplicateName_returns409() throws Exception {
        String otherName = unique("Patch Conflict Other");
        createDepartment(otherName, null, null, null);

        JsonNode victim = createDepartment(unique("Patch Conflict Victim"),
                null, null, null);

        mockMvc.perform(patch("/departments/{id}", victim.get("id").asText())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.createObjectNode()
                                .put("name", otherName).toString()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").isNotEmpty());

        // Victim row is untouched by the failed patch.
        JsonNode fetched = getById(victim.get("id").asText());
        assertThat(fetched.get("name").asText()).isEqualTo(victim.get("name").asText());
    }

    @Test
    void patchUnknownId_returns404() throws Exception {
        mockMvc.perform(patch("/departments/{id}", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.createObjectNode()
                                .put("name", unique("Ghost")).toString()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void patchNameTooLong_returns400WithFieldError() throws Exception {
        JsonNode created = createDepartment(unique("Patch TooLong"), null, null, null);

        mockMvc.perform(patch("/departments/{id}", created.get("id").asText())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.createObjectNode()
                                .put("name", "a".repeat(151)).toString()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").isNotEmpty());
    }

    @Test
    void patchBlankName_returns400() throws Exception {
        JsonNode created = createDepartment(unique("Patch BlankName"), null, null, null);

        mockMvc.perform(patch("/departments/{id}", created.get("id").asText())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.createObjectNode()
                                .put("name", "   ").toString()))
                .andExpect(status().isBadRequest());

        JsonNode fetched = getById(created.get("id").asText());
        assertThat(fetched.get("name").asText()).isEqualTo(created.get("name").asText());
    }

    @Test
    void patchMalformedUuid_returns400() throws Exception {
        mockMvc.perform(patch("/departments/{id}", "not-a-uuid")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"x\"}"))
                .andExpect(status().isBadRequest());
    }
}
