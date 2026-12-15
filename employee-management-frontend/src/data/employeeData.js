// ─── Lookup tables ───────────────────────────────────────────────────────────

export const DEPARTMENTS = [
  'Engineering',
  'Human Resources',
  'Finance',
  'Marketing',
  'Operations',
  'Sales',
  'Design',
];

export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Intern'];

export const STATUSES = ['Active', 'Inactive', 'On Leave'];

export const ALL_SKILLS = [
  'Java', 'Python', 'JavaScript', 'React', 'Spring Boot', 'SQL',
  'TypeScript', 'Node.js', 'AWS', 'Docker',
];

export const DESIGNATIONS = {
  Engineering:      ['Software Engineer', 'Senior Engineer', 'Tech Lead', 'DevOps Engineer'],
  'Human Resources':['HR Manager', 'HR Executive', 'Talent Acquisition Specialist'],
  Finance:          ['Financial Analyst', 'Accountant', 'Finance Manager'],
  Marketing:        ['Marketing Manager', 'Content Strategist', 'SEO Specialist'],
  Operations:       ['Operations Manager', 'Business Analyst', 'Project Coordinator'],
  Sales:            ['Sales Executive', 'Account Manager', 'Sales Manager'],
  Design:           ['UI/UX Designer', 'Graphic Designer', 'Product Designer'],
};

// ─── Employee records ─────────────────────────────────────────────────────────

export const EMPLOYEES = [
  {
    id: 'EMP-001', name: 'James Anderson',   email: 'j.anderson@company.com',
    department: 'Engineering',      designation: 'Tech Lead',
    employmentType: 'Full-time',    joiningDate: '2021-03-15',
    status: 'Active',
    skills: ['Java', 'Spring Boot', 'SQL'],
    phone: '+1 (555) 101-0001', location: 'New York, NY',
  },
  {
    id: 'EMP-002', name: 'Priya Sharma',      email: 'p.sharma@company.com',
    department: 'Human Resources',  designation: 'HR Manager',
    employmentType: 'Full-time',    joiningDate: '2020-07-01',
    status: 'Active',
    skills: ['SQL'],
    phone: '+1 (555) 101-0002', location: 'Austin, TX',
  },
  {
    id: 'EMP-003', name: 'Michael Chen',      email: 'm.chen@company.com',
    department: 'Finance',          designation: 'Financial Analyst',
    employmentType: 'Full-time',    joiningDate: '2022-01-10',
    status: 'Active',
    skills: ['Python', 'SQL'],
    phone: '+1 (555) 101-0003', location: 'Chicago, IL',
  },
  {
    id: 'EMP-004', name: 'Sofia Martinez',    email: 's.martinez@company.com',
    department: 'Marketing',        designation: 'Marketing Manager',
    employmentType: 'Full-time',    joiningDate: '2019-11-22',
    status: 'Inactive',
    skills: ['JavaScript'],
    phone: '+1 (555) 101-0004', location: 'Miami, FL',
  },
  {
    id: 'EMP-005', name: 'David Thompson',    email: 'd.thompson@company.com',
    department: 'Engineering',      designation: 'Software Engineer',
    employmentType: 'Full-time',    joiningDate: '2023-02-14',
    status: 'Active',
    skills: ['JavaScript', 'React', 'Node.js'],
    phone: '+1 (555) 101-0005', location: 'Seattle, WA',
  },
  {
    id: 'EMP-006', name: 'Emily Watson',      email: 'e.watson@company.com',
    department: 'Design',           designation: 'UI/UX Designer',
    employmentType: 'Full-time',    joiningDate: '2022-06-30',
    status: 'Active',
    skills: ['JavaScript', 'React'],
    phone: '+1 (555) 101-0006', location: 'Los Angeles, CA',
  },
  {
    id: 'EMP-007', name: 'Raj Patel',         email: 'r.patel@company.com',
    department: 'Operations',       designation: 'Operations Manager',
    employmentType: 'Full-time',    joiningDate: '2020-04-18',
    status: 'Active',
    skills: ['SQL', 'Python'],
    phone: '+1 (555) 101-0007', location: 'Dallas, TX',
  },
  {
    id: 'EMP-008', name: 'Laura Kim',         email: 'l.kim@company.com',
    department: 'Sales',            designation: 'Sales Manager',
    employmentType: 'Part-time',    joiningDate: '2021-09-05',
    status: 'Inactive',
    skills: ['SQL'],
    phone: '+1 (555) 101-0008', location: 'Boston, MA',
  },
  {
    id: 'EMP-009', name: 'Carlos Rivera',     email: 'c.rivera@company.com',
    department: 'Engineering',      designation: 'Senior Engineer',
    employmentType: 'Full-time',    joiningDate: '2020-12-01',
    status: 'Active',
    skills: ['Java', 'Spring Boot', 'Docker', 'AWS'],
    phone: '+1 (555) 101-0009', location: 'San Francisco, CA',
  },
  {
    id: 'EMP-010', name: 'Amelia Foster',     email: 'a.foster@company.com',
    department: 'Finance',          designation: 'Accountant',
    employmentType: 'Full-time',    joiningDate: '2023-04-20',
    status: 'Active',
    skills: ['SQL', 'Python'],
    phone: '+1 (555) 101-0010', location: 'Denver, CO',
  },
  {
    id: 'EMP-011', name: 'Noah Williams',     email: 'n.williams@company.com',
    department: 'Marketing',        designation: 'Content Strategist',
    employmentType: 'Contract',     joiningDate: '2022-08-11',
    status: 'Active',
    skills: ['JavaScript'],
    phone: '+1 (555) 101-0011', location: 'Portland, OR',
  },
  {
    id: 'EMP-012', name: 'Yuki Tanaka',       email: 'y.tanaka@company.com',
    department: 'Design',           designation: 'Product Designer',
    employmentType: 'Full-time',    joiningDate: '2021-05-27',
    status: 'On Leave',
    skills: ['JavaScript', 'React', 'TypeScript'],
    phone: '+1 (555) 101-0012', location: 'Atlanta, GA',
  },
  {
    id: 'EMP-013', name: 'Oliver Brown',      email: 'o.brown@company.com',
    department: 'Engineering',      designation: 'DevOps Engineer',
    employmentType: 'Full-time',    joiningDate: '2022-10-03',
    status: 'Active',
    skills: ['Docker', 'AWS', 'Python'],
    phone: '+1 (555) 101-0013', location: 'Phoenix, AZ',
  },
  {
    id: 'EMP-014', name: 'Fatima Al-Hassan',  email: 'f.alhassan@company.com',
    department: 'Human Resources',  designation: 'Talent Acquisition Specialist',
    employmentType: 'Full-time',    joiningDate: '2023-01-16',
    status: 'Active',
    skills: ['SQL'],
    phone: '+1 (555) 101-0014', location: 'Houston, TX',
  },
  {
    id: 'EMP-015', name: 'Liam Johnson',      email: 'l.johnson@company.com',
    department: 'Sales',            designation: 'Account Manager',
    employmentType: 'Full-time',    joiningDate: '2021-07-08',
    status: 'Active',
    skills: ['SQL'],
    phone: '+1 (555) 101-0015', location: 'Philadelphia, PA',
  },
  {
    id: 'EMP-016', name: 'Isabella Scott',    email: 'i.scott@company.com',
    department: 'Operations',       designation: 'Business Analyst',
    employmentType: 'Full-time',    joiningDate: '2020-02-29',
    status: 'Active',
    skills: ['SQL', 'Python'],
    phone: '+1 (555) 101-0016', location: 'San Diego, CA',
  },
  {
    id: 'EMP-017', name: 'Ethan Davis',       email: 'e.davis@company.com',
    department: 'Engineering',      designation: 'Software Engineer',
    employmentType: 'Intern',       joiningDate: '2023-06-12',
    status: 'Active',
    skills: ['JavaScript', 'React', 'TypeScript'],
    phone: '+1 (555) 101-0017', location: 'Nashville, TN',
  },
  {
    id: 'EMP-018', name: 'Nadia Okafor',      email: 'n.okafor@company.com',
    department: 'Marketing',        designation: 'SEO Specialist',
    employmentType: 'Contract',     joiningDate: '2022-03-07',
    status: 'On Leave',
    skills: ['JavaScript', 'SQL'],
    phone: '+1 (555) 101-0018', location: 'Columbus, OH',
  },
  {
    id: 'EMP-019', name: 'Henry Clark',       email: 'h.clark@company.com',
    department: 'Finance',          designation: 'Finance Manager',
    employmentType: 'Full-time',    joiningDate: '2019-08-14',
    status: 'Active',
    skills: ['SQL', 'Python'],
    phone: '+1 (555) 101-0019', location: 'Charlotte, NC',
  },
  {
    id: 'EMP-020', name: 'Mei Lin',           email: 'm.lin@company.com',
    department: 'Design',           designation: 'Graphic Designer',
    employmentType: 'Part-time',    joiningDate: '2023-09-01',
    status: 'Active',
    skills: ['JavaScript'],
    phone: '+1 (555) 101-0020', location: 'Las Vegas, NV',
  },
  {
    id: 'EMP-021', name: 'Samuel Wright',     email: 's.wright@company.com',
    department: 'Sales',            designation: 'Sales Executive',
    employmentType: 'Full-time',    joiningDate: '2022-11-23',
    status: 'Active',
    skills: ['SQL'],
    phone: '+1 (555) 101-0021', location: 'Memphis, TN',
  },
  {
    id: 'EMP-022', name: 'Aisha Malik',       email: 'a.malik@company.com',
    department: 'Human Resources',  designation: 'HR Executive',
    employmentType: 'Full-time',    joiningDate: '2021-01-19',
    status: 'Active',
    skills: ['SQL'],
    phone: '+1 (555) 101-0022', location: 'Baltimore, MD',
  },
  {
    id: 'EMP-023', name: 'Daniel Lee',        email: 'd.lee@company.com',
    department: 'Engineering',      designation: 'Senior Engineer',
    employmentType: 'Full-time',    joiningDate: '2020-05-06',
    status: 'Active',
    skills: ['Java', 'Spring Boot', 'SQL', 'Docker'],
    phone: '+1 (555) 101-0023', location: 'Indianapolis, IN',
  },
  {
    id: 'EMP-024', name: 'Grace Thompson',    email: 'g.thompson@company.com',
    department: 'Operations',       designation: 'Project Coordinator',
    employmentType: 'Contract',     joiningDate: '2023-03-28',
    status: 'Inactive',
    skills: ['SQL'],
    phone: '+1 (555) 101-0024', location: 'Louisville, KY',
  },
];

// ─── Derived data for Dashboard charts ───────────────────────────────────────

export const DEPT_CHART_DATA = DEPARTMENTS.map((dept) => ({
  name: dept.replace('Human Resources', 'HR'),
  count: EMPLOYEES.filter((e) => e.department === dept).length,
}));

export const STATUS_CHART_DATA = [
  { name: 'Active',   value: EMPLOYEES.filter((e) => e.status === 'Active').length },
  { name: 'Inactive', value: EMPLOYEES.filter((e) => e.status === 'Inactive').length },
];

export const SUMMARY = {
  total:       EMPLOYEES.length,
  active:      EMPLOYEES.filter((e) => e.status === 'Active').length,
  inactive:    EMPLOYEES.filter((e) => e.status === 'Inactive').length,
  departments: DEPARTMENTS.length,
};
