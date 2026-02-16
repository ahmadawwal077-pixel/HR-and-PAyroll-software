/**
 * TypeScript Interfaces for HR Payroll System
 */

// Employee emergency contact
export interface EmergencyContact {
  name: string
  relationship: string
  phone: string
}

// Employee document
export interface EmployeeDocument {
  _id?: string
  filename: string
  path: string
  mimetype: string
  size: number
  uploadedBy?: string
  createdAt?: Date
}

// Department
export interface Department {
  _id?: string
  name: string
  company?: string
  manager?: string | Employee
  createdAt?: Date
  updatedAt?: Date
}

// Employee
export interface Employee {
  _id?: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  employeeId: string
  position: string
  department?: string | Department
  manager?: string | Employee
  company?: string
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'TEMPORARY'
  startDate: string | Date
  endDate?: string | Date
  dob?: string | Date
  gender?: 'MALE' | 'FEMALE' | 'OTHER'
  address?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  maritalStatus?: 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED'
  emergencyContacts?: EmergencyContact[]
  documents?: EmployeeDocument[]
  isArchived?: boolean
  createdAt?: Date
  updatedAt?: Date
}

// Salary
export interface Salary {
  _id?: string
  employee: string | Employee
  baseSalary: number
  allowances?: Record<string, number>
  deductions?: Record<string, number>
  effectiveDate: string | Date
  endDate?: string | Date
  company?: string
  createdAt?: Date
  updatedAt?: Date
}

// User
export interface User {
  _id?: string
  name: string
  email: string
  role: 'SUPER_ADMIN' | 'COMPANY_ADMIN' | 'MANAGER' | 'EMPLOYEE'
  company?: string
  active: boolean
  lastLogin?: Date
  createdAt?: Date
  updatedAt?: Date
}

// Dashboard Stats
export interface DashboardStats {
  totalEmployees: number
  activeEmployees: number
  totalDepartments: number
  newEmployeesThisMonth: number
  averageSalary?: number
  employeesByDepartment: Array<{
    department: string
    count: number
  }>
  employeesByType: Array<{
    type: string
    count: number
  }>
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
  total?: number
  page?: number
  limit?: number
  totalPages?: number
  hasMore?: boolean
}

export interface EmployeeListResponse extends ApiResponse<Employee[]> {
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasMore: boolean
  }
}

// Form types
export interface EmployeeFormData {
  firstName: string
  lastName: string
  email: string
  phone?: string
  employeeId: string
  position: string
  department?: string
  manager?: string
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'TEMPORARY'
  startDate: string
  endDate?: string
  dob?: string
  gender?: 'MALE' | 'FEMALE' | 'OTHER'
  address?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  maritalStatus?: 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED'
  emergencyContacts?: EmergencyContact[]
}

export interface DepartmentFormData {
  name: string
  manager?: string
}

// Table column filter types
export interface TableFilters {
  search?: string
  department?: string
  employmentType?: string
  page?: number
  limit?: number
}

// Pagination
export interface PaginationState {
  pageIndex: number
  pageSize: number
}

// Sort state
export interface SortState {
  id: string
  desc: boolean
}
