const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api';

/**
 * GET /employees/{id}
 *
 * Fetches a single employee by their server UUID. Used to hydrate the
 * view drawer with fresh server state rather than relying on the
 * possibly stale table row.
 *
 * @param {string} id - employee server UUID (use row.uuid, NOT row.id/employeeCode)
 * @returns {Promise<object>} the EmployeeResponse from the server
 * @throws {Error} with a human-readable message on 4xx/5xx or network failure
 */
export async function getEmployeeById(id) {
  const response = await fetch(`${BASE_URL}/employees/${encodeURIComponent(id)}`);

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body.message) errorMessage = body.message;
    } catch (_) {
      // non-JSON body — keep status-code message
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * POST /employees/all
 *
 * Fetches a paginated, filtered list of employees. Lookup filters
 * (department, employmentType, status, skills) take list_values/departments
 * UUIDs — the same ids the dropdown endpoints return.
 *
 * @param {{ page?: number, pageSize?: number, search?: string, department?: string, employmentType?: string, status?: string, skills?: string[], joiningDateFrom?: string, joiningDateTo?: string, activeOnly?: boolean, sortBy?: string, sortDirection?: string }} params
 * @returns {Promise<{ employees: object[], totalCount: number, currentPage: number, pageSize: number, totalPages: number, hasNextPage: boolean, hasPreviousPage: boolean }>}
 * @throws {Error} with a human-readable message on 4xx/5xx or network failure
 */
export async function getAllEmployees(params = {}) {
  const response = await fetch(`${BASE_URL}/employees/all`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(params),
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body.message)    errorMessage = body.message;
      if (body.fieldErrors) {
        const first = Object.values(body.fieldErrors)[0];
        if (first) errorMessage = first;
      }
    } catch (_) {
      // non-JSON body — keep status-code message
    }
    throw new Error(errorMessage);
  }

  return response.json();
}


/**
 * POST /employees
 * Creates a new employee.
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function createEmployee(payload) {
  const response = await fetch(`${BASE_URL}/employees`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body.message)     errorMessage = body.message;
      if (body.fieldErrors) {
        const first = Object.values(body.fieldErrors)[0];
        if (first) errorMessage = first;
      }
    } catch (_) {}
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * PUT /employees/{id}
 *
 * Fully replaces the editable fields of an employee (name, phone,
 * departmentId, joiningDate, employmentTypeId, statusId, designationId,
 * skillIds, location). Email is immutable and never sent; server-generated
 * fields (employeeCode, createdOn) cannot be changed. Backend rules:
 * 404 unknown id, 400 validation failure or invalid lookup UUIDs.
 *
 * @param {string} id employee server UUID (use row.uuid, NOT row.id/employeeCode)
 * @param {{ name: string, phone?: string, departmentId: string, joiningDate: string, employmentTypeId?: string, statusId?: string, designationId?: string, skillIds?: string[], location?: string }} payload
 * @returns {Promise<object>} the updated EmployeeResponse from the server
 * @throws {Error} with a human-readable message on 4xx/5xx or network failure
 */
export async function updateEmployee(id, payload) {
  const response = await fetch(`${BASE_URL}/employees/${encodeURIComponent(id)}`, {
    method:  'PUT',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      // 404 Not Found — unknown employee id (e.g. deleted in another tab)
      if (response.status === 404 && body.message) {
        errorMessage = body.message;
      }
      // 400 Bad Request — validation errors
      else if (response.status === 400 && body.fieldErrors) {
        const first = Object.values(body.fieldErrors)[0];
        if (first) errorMessage = first;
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
 * GET /employees/dropdown/employment-types
 * @returns {Promise<Array<{ id: string, name: string }>>}
 */
export async function getEmploymentTypes() {
  const response = await fetch(`${BASE_URL}/employees/dropdown/employment-types`);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

/**
 * GET /employees/dropdown/statuses
 * @returns {Promise<Array<{ id: string, name: string }>>}
 */
export async function getStatuses() {
  const response = await fetch(`${BASE_URL}/employees/dropdown/statuses`);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

/**
 * GET /employees/dropdown/skills
 * @returns {Promise<Array<{ id: string, name: string }>>}
 */
export async function getSkills() {
  const response = await fetch(`${BASE_URL}/employees/dropdown/skills`);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

/**
 * GET /departments/dropdown
 * @returns {Promise<Array<{ id: string, name: string }>>}
 */
export async function getDepartmentsDropdown() {
  const response = await fetch(`${BASE_URL}/departments/dropdown`);

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body.message) errorMessage = body.message;
    } catch (_) {}
    throw new Error(errorMessage);
  }

  return response.json();
}
