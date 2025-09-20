// Mock data for departments
export const departments = [
  { id: 1, name: 'Human Resources', description: 'HR department' },
  { id: 2, name: 'Information Technology', description: 'IT department' },
  { id: 3, name: 'Finance', description: 'Finance department' },
  { id: 4, name: 'Marketing', description: 'Marketing department' },
];

// Mock data for positions
export const positions = [
  { id: 1, title: 'HR Manager', department: 1 },
  { id: 2, title: 'Software Engineer', department: 2 },
  { id: 3, title: 'Financial Analyst', department: 3 },
  { id: 4, title: 'Marketing Specialist', department: 4 },
];

// Mock data for employees
export const employees = [
  {
    id: 1,
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    department: 2,
    position: 2,
    joinDate: '2023-01-15',
    salary: 75000,
  },
  {
    id: 2,
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@example.com',
    department: 1,
    position: 1,
    joinDate: '2023-02-20',
    salary: 85000,
  },
];

// Mock data for attendance
export const attendance = [
  {
    id: 1,
    employeeId: 1,
    date: '2023-09-21',
    checkIn: '09:00',
    checkOut: '17:00',
    status: 'present',
  },
];

// Mock data for leave applications
export const leaveApplications = [
  {
    id: 1,
    employeeId: 1,
    startDate: '2023-10-01',
    endDate: '2023-10-05',
    type: 'vacation',
    status: 'pending',
    reason: 'Annual vacation',
  },
];