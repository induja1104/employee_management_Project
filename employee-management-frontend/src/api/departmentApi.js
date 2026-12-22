const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api';

/**
 * POST /departments/all
 *
 * Fetches a paginated, filtered list of departments.
 *
 * @param {{ page?: number, pageSize?: number, search?: string, includeInactive?: boolean, sortBy?: string, sortDirection?: string }} params
 * @returns {Promise<{ departments: object[], totalCount: number, currentPage: number, pageSize: number, totalPages: number, hasNextPage: boolean, hasPreviousPage: boolean }>}
 * @throws {Error} with a human-readable message on 4xx/5xx or network failure
 */
export async function getAllDepartments(params = {}) {
  const response = await fetch(`${BASE_URL}/departments/all`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(params),
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body.message)    errorMessage = body.message;
    } catch (_) {
      // non-JSON body — keep status-code message
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * GET /departments/{id}
 *
 * Fetches a single department by its UUID. Used to hydrate the view drawer
 * with fresh server state instead of relying on the possibly stale table row.
 *
 * @param {string} id department UUID
 * @returns {Promise<object>} the DepartmentResponse from the server
 * @throws {Error} with a human-readable message on 4xx/5xx or network failure
 */
export async function getDepartmentById(id) {
  const response = await fetch(`${BASE_URL}/departments/${encodeURIComponent(id)}`);

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      // 404 Not Found — unknown department id
      if (response.status === 404 && body.message) {
        errorMessage = body.message;
      } else if (body.message) {
        errorMessage = body.message;
      }
    } catch (_) {
      // non-JSON body — keep status-code message
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * PUT /departments/{id}
 *
 * Fully replaces the editable fields of a department (name, description,
 * location, isActive). Server-generated fields (departmentCode, createdOn)
 * cannot be changed. Backend rules: 404 unknown id, 409 duplicate name,
 * 400 validation failure.
 *
 * @param {string} id department UUID
 * @param {{ name: string, description?: string, location?: string, isActive: boolean }} payload
 * @returns {Promise<object>} the updated DepartmentResponse from the server
 * @throws {Error} with a human-readable message on 4xx/5xx or network failure
 */
export async function updateDepartment(id, payload) {
  const response = await fetch(`${BASE_URL}/departments/${encodeURIComponent(id)}`, {
    method:  'PUT',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      // 409 Conflict — duplicate name
      if (response.status === 409 && body.message) {
        errorMessage = body.message;
      }
      // 404 Not Found — unknown department id (e.g. deleted in another tab)
      else if (response.status === 404 && body.message) {
        errorMessage = body.message;
      }
      // 400 Bad Request — validation errors
      else if (response.status === 400 && body.fieldErrors) {
        const fields = Object.entries(body.fieldErrors)
          .map(([f, m]) => `${f}: ${m}`)
          .join('; ');
        errorMessage = fields;
      } else if (body.message) {
        errorMessage = body.message;
      }
    } catch (_) {
      // response body was not JSON — keep the status-code message
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * PATCH /departments/{id}
 *
 * Partially updates a department. Only the supplied fields are written — this
 * wrapper serves both the edit modal (name/description/location) and the
 * activate/deactivate action (isActive only). Backend rules: 404 unknown id,
 * 409 duplicate name or inactive-department edit rejection, 400 validation or
 * empty patch body.
 *
 * @param {string} id department UUID
 * @param {{ name?: string, description?: string, location?: string, isActive?: boolean }} payload
 * @returns {Promise<object>} the patched DepartmentPatchResponse from the server
 * @throws {Error} with a human-readable message on 4xx/5xx or network failure
 */
export async function patchDepartment(id, payload) {
  const response = await fetch(`${BASE_URL}/departments/${encodeURIComponent(id)}`, {
    method:  'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      // 409 Conflict — duplicate name, or editing an inactive department
      if (response.status === 409 && body.message) {
        errorMessage = body.message;
      }
      // 404 Not Found — unknown department id (e.g. deleted in another tab)
      else if (response.status === 404 && body.message) {
        errorMessage = body.message;
      }
      // 400 Bad Request — validation errors or an empty patch body
      else if (response.status === 400 && body.fieldErrors) {
        const fields = Object.entries(body.fieldErrors)
          .map(([f, m]) => `${f}: ${m}`)
          .join('; ');
        errorMessage = fields;
      } else if (body.message) {
        errorMessage = body.message;
      }
    } catch (_) {
      // response body was not JSON — keep the status-code message
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * PATCH /departments/{id}/activate
 *
 * Activates a department. Shows as "activate" in the browser network tab.
 *
 * @param {string} id department UUID
 * @returns {Promise<object>} the patched DepartmentPatchResponse from the server
 * @throws {Error} with a human-readable message on 4xx/5xx or network failure
 */
export async function activateDepartment(id) {
  const response = await fetch(
    `${BASE_URL}/departments/${encodeURIComponent(id)}/activate`,
    { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: true }) }
  );

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body.message) errorMessage = body.message;
    } catch (_) { /* non-JSON */ }
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * PATCH /departments/{id}/deactivate
 *
 * Deactivates a department. Shows as "deactivate" in the browser network tab.
 *
 * @param {string} id department UUID
 * @returns {Promise<object>} the patched DepartmentPatchResponse from the server
 * @throws {Error} with a human-readable message on 4xx/5xx or network failure
 */
export async function deactivateDepartment(id) {
  const response = await fetch(
    `${BASE_URL}/departments/${encodeURIComponent(id)}/deactivate`,
    { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: false }) }
  );

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body.message) errorMessage = body.message;
    } catch (_) { /* non-JSON */ }
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * POST /departments
 *
 * Sends a create-department request to the backend.
 *
 * @param {{ name: string, description?: string, location?: string, isActive?: boolean }} payload
 * @returns {Promise<object>} the created DepartmentResponse from the server
 * @throws {Error} with a human-readable message on 4xx/5xx or network failure
 */
export async function createDepartment(payload) {
  const response = await fetch(`${BASE_URL}/departments`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      // 409 Conflict — duplicate name
      if (response.status === 409 && body.message) {
        errorMessage = body.message;
      }
      // 400 Bad Request — validation errors
      else if (response.status === 400 && body.fieldErrors) {
        const fields = Object.entries(body.fieldErrors)
          .map(([f, m]) => `${f}: ${m}`)
          .join('; ');
        errorMessage = fields;
      } else if (response.status === 400 && body.message) {
        errorMessage = body.message;
      }
    } catch (_) {
      // response body was not JSON — keep the status-code message
    }
    throw new Error(errorMessage);
  }

  return response.json();
}
