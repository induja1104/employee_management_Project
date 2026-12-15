import { EMPLOYEES } from './employeeData';

// ─── Static department records ────────────────────────────────────────────────
export const INITIAL_DEPARTMENTS = [
  {
    id:          'DEPT-001',
    name:        'Engineering',
    description: 'Responsible for software development, infrastructure, and technical architecture across all products.',
    managerId:   'EMP-001',
    location:    'New York, NY',
    createdDate: '2018-01-15',
    status:      'Active',
  },
  {
    id:          'DEPT-002',
    name:        'Human Resources',
    description: 'Manages recruitment, employee relations, benefits administration, and organisational development.',
    managerId:   'EMP-002',
    location:    'Austin, TX',
    createdDate: '2018-01-15',
    status:      'Active',
  },
  {
    id:          'DEPT-003',
    name:        'Finance',
    description: 'Handles financial planning, accounting, budgeting, and reporting for the organisation.',
    managerId:   'EMP-019',
    location:    'Chicago, IL',
    createdDate: '2018-02-01',
    status:      'Active',
  },
  {
    id:          'DEPT-004',
    name:        'Marketing',
    description: 'Drives brand awareness, demand generation, content strategy, and digital marketing campaigns.',
    managerId:   'EMP-004',
    location:    'Miami, FL',
    createdDate: '2018-03-10',
    status:      'Active',
  },
  {
    id:          'DEPT-005',
    name:        'Operations',
    description: 'Oversees day-to-day business operations, process optimisation, and project coordination.',
    managerId:   'EMP-007',
    location:    'Dallas, TX',
    createdDate: '2018-03-10',
    status:      'Active',
  },
  {
    id:          'DEPT-006',
    name:        'Sales',
    description: 'Responsible for revenue generation, account management, and business development activities.',
    managerId:   'EMP-008',
    location:    'Boston, MA',
    createdDate: '2018-04-05',
    status:      'Active',
  },
  {
    id:          'DEPT-007',
    name:        'Design',
    description: 'Creates user experiences, visual design systems, and product design for all customer-facing products.',
    managerId:   'EMP-006',
    location:    'Los Angeles, CA',
    createdDate: '2019-06-20',
    status:      'Active',
  },
];

// ─── Designations that qualify as managerial roles ────────────────────────────
export const MANAGER_DESIGNATIONS = new Set([
  'Tech Lead',
  'HR Manager',
  'HR Executive',
  'Finance Manager',
  'Marketing Manager',
  'Operations Manager',
  'Sales Manager',
  'UI/UX Designer',      // Design lead for the sample data set
]);

/**
 * Returns employees whose designation is managerial OR who are explicitly
 * assigned as a department manager in the given departments list.
 * Falls back to all designation-based managers when no departments are passed.
 */
export function getManagerEmployees(employees, departments = []) {
  const assignedIds = new Set(departments.map((d) => d.managerId).filter(Boolean));
  return employees.filter(
    (e) => MANAGER_DESIGNATIONS.has(e.designation) || assignedIds.has(e.id)
  );
}

// ─── Locations available in the dropdown ─────────────────────────────────────
export const LOCATIONS = [
  'New York, NY',
  'Austin, TX',
  'Chicago, IL',
  'Miami, FL',
  'Dallas, TX',
  'Boston, MA',
  'Los Angeles, CA',
  'San Francisco, CA',
  'Seattle, WA',
  'Denver, CO',
];

// ─── Helper: compute employee count per department name ───────────────────────
export function getEmpCountMap(employees) {
  const map = {};
  employees.forEach((e) => {
    map[e.department] = (map[e.department] ?? 0) + 1;
  });
  return map;
}

// ─── Helper: get employees belonging to a department name ─────────────────────
export function getEmployeesForDept(employees, deptName) {
  return employees.filter((e) => e.department === deptName);
}

// ─── Helper: generate next department ID ─────────────────────────────────────
export function nextDeptId(departments) {
  const max = departments.reduce((acc, d) => {
    const n = parseInt(d.id.replace('DEPT-', ''), 10);
    return isNaN(n) ? acc : Math.max(acc, n);
  }, 0);
  return `DEPT-${String(max + 1).padStart(3, '0')}`;
}
