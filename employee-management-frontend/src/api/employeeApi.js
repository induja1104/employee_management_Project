const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api';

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
