// ─── Shared ────────────────────────────────────────────────────────────────

export type ActiveStatus = 'Active' | 'Inactive';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// ─── Company ───────────────────────────────────────────────────────────────

export interface Company {
  id: number;
  name: string;
  legalName: string;
  registrationNo: string;
  baseCurrency: string;
  timeZone: string;
  status: ActiveStatus;
  createdDate: string;
}

export type CompanyFormData = Pick<Company, 'name' | 'legalName' | 'registrationNo' | 'baseCurrency' | 'timeZone'>;

// ─── Branch ────────────────────────────────────────────────────────────────

export interface Branch {
  id: number;
  branchId: string;
  branchName: string;
  branchCode: string;
  companyId: number;
  companyName: string;
  address: string;
  contactNumber: string;
  email: string;
  status: ActiveStatus;
}

export type BranchFormData = Omit<Branch, 'id' | 'branchId' | 'companyName'>;

// ─── Department ────────────────────────────────────────────────────────────

export interface Department {
  id: number;
  departmentId: string;
  departmentName: string;
  departmentCode: string;
  companyId: number;
  companyName: string;
  branchId: number;
  branchName: string;
  departmentManagerId: number | null;
  departmentManagerName: string;
  description: string;
  status: ActiveStatus;
}

export type DepartmentFormData = Omit<
  Department,
  'id' | 'departmentId' | 'companyName' | 'branchName' | 'departmentManagerName'
>;

// ─── Employee ──────────────────────────────────────────────────────────────

export type EmploymentStatus = 'Active' | 'Inactive' | 'On Leave' | 'Terminated';

export interface Employee {
  id: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  companyId: number;
  companyName: string;
  branchId: number;
  branchName: string;
  departmentId: number;
  departmentName: string;
  jobTitle: string;
  reportingManagerId: number | null;
  reportingManagerName: string;
  joiningDate: string;
  employmentStatus: EmploymentStatus;
}

export type EmployeeFormData = Omit<
  Employee,
  'id' | 'employeeId' | 'companyName' | 'branchName' | 'departmentName' | 'reportingManagerName'
>;

// ─── Dashboard ─────────────────────────────────────────────────────────────

export interface OrganizationStats {
  totalCompanies: number;
  totalBranches: number;
  totalDepartments: number;
  totalEmployees: number;
  activeCompanies: number;
  inactiveCompanies: number;
  activeBranches: number;
  inactiveBranches: number;
  activeDepartments: number;
  inactiveDepartments: number;
  activeEmployees: number;
  inactiveEmployees: number;
  recentCompanies: Company[];
}

// ─── Filter / Query helpers ────────────────────────────────────────────────

export interface CompanyFilters {
  search?: string;
  status?: ActiveStatus | '';
  page?: number;
  pageSize?: number;
}

export interface BranchFilters {
  search?: string;
  status?: ActiveStatus | '';
  companyId?: number | '';
  page?: number;
  pageSize?: number;
}

export interface DepartmentFilters {
  search?: string;
  status?: ActiveStatus | '';
  companyId?: number | '';
  branchId?: number | '';
  page?: number;
  pageSize?: number;
}

export interface EmployeeFilters {
  search?: string;
  status?: EmploymentStatus | '';
  companyId?: number | '';
  branchId?: number | '';
  departmentId?: number | '';
  page?: number;
  pageSize?: number;
}
