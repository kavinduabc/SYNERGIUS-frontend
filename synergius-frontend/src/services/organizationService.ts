/**
 * organizationService.ts
 *
 * Axios-based service for the Organization Management module.
 * Currently wired to mock data via mockOrganizationService.
 * To switch to the real backend, replace the mock functions with the
 * real Axios calls defined in `realApi` below, and change the
 * `USE_MOCK` flag to `false`.
 */

import axios from 'axios';
import type {
  Company,
  CompanyFormData,
  CompanyFilters,
  Branch,
  BranchFormData,
  BranchFilters,
  Department,
  DepartmentFormData,
  DepartmentFilters,
  Employee,
  EmployeeFormData,
  EmployeeFilters,
  OrganizationStats,
  PaginatedResponse,
} from '../types/organization';
import {
  mockCompanies,
  mockBranches,
  mockDepartments,
  mockEmployees,
  mockOrgStats,
} from './mockData';

// ─── Config ────────────────────────────────────────────────────────────────

const USE_MOCK = true; // flip to false when backend is ready

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach auth token automatically when available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Helpers ───────────────────────────────────────────────────────────────

function delay(ms = 400): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function paginate<T>(items: T[], page = 1, pageSize = 10): PaginatedResponse<T> {
  const start = (page - 1) * pageSize;
  return {
    data: items.slice(start, start + pageSize),
    total: items.length,
    page,
    pageSize,
  };
}

// ─── Mock implementation ───────────────────────────────────────────────────

// Local mutable copies so CRUD operations reflect in the UI during the session
let companies = [...mockCompanies];
let branches = [...mockBranches];
let departments = [...mockDepartments];
let employees = [...mockEmployees];
let nextId = { companies: 10, branches: 10, departments: 10, employees: 10 };

const mockApi = {
  // ── Stats ───────────────────────────────────────────────────────────────
  async getStats(): Promise<OrganizationStats> {
    await delay();
    return {
      ...mockOrgStats,
      totalCompanies: companies.length,
      totalBranches: branches.length,
      totalDepartments: departments.length,
      totalEmployees: employees.length,
      activeCompanies: companies.filter((c) => c.status === 'Active').length,
      inactiveCompanies: companies.filter((c) => c.status === 'Inactive').length,
      activeBranches: branches.filter((b) => b.status === 'Active').length,
      inactiveBranches: branches.filter((b) => b.status === 'Inactive').length,
      activeDepartments: departments.filter((d) => d.status === 'Active').length,
      inactiveDepartments: departments.filter((d) => d.status === 'Inactive').length,
      activeEmployees: employees.filter((e) => e.employmentStatus === 'Active').length,
      inactiveEmployees: employees.filter((e) => e.employmentStatus !== 'Active').length,
      recentCompanies: [...companies].sort((a, b) => b.id - a.id).slice(0, 3),
    };
  },

  // ── Companies ───────────────────────────────────────────────────────────
  async getCompanies(filters: CompanyFilters = {}): Promise<PaginatedResponse<Company>> {
    await delay();
    let result = [...companies];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.legalName.toLowerCase().includes(q) ||
          c.registrationNo.toLowerCase().includes(q),
      );
    }
    if (filters.status) result = result.filter((c) => c.status === filters.status);
    return paginate(result, filters.page, filters.pageSize);
  },

  async getCompany(id: number): Promise<Company> {
    await delay();
    const c = companies.find((x) => x.id === id);
    if (!c) throw new Error('Company not found');
    return c;
  },

  async createCompany(data: CompanyFormData): Promise<Company> {
    await delay();
    const id = ++nextId.companies;
    const company: Company = {
      ...data,
      id,
      status: 'Active',
      createdDate: new Date().toISOString().split('T')[0],
    };
    companies = [company, ...companies];
    return company;
  },

  async updateCompany(id: number, data: Partial<CompanyFormData>): Promise<Company> {
    await delay();
    companies = companies.map((c) => (c.id === id ? { ...c, ...data } : c));
    return companies.find((c) => c.id === id)!;
  },

  async deleteCompany(id: number): Promise<void> {
    await delay();
    companies = companies.filter((c) => c.id !== id);
  },

  // ── Branches ────────────────────────────────────────────────────────────
  async getBranches(filters: BranchFilters = {}): Promise<PaginatedResponse<Branch>> {
    await delay();
    let result = [...branches];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (b) =>
          b.branchName.toLowerCase().includes(q) ||
          b.branchCode.toLowerCase().includes(q) ||
          b.email.toLowerCase().includes(q),
      );
    }
    if (filters.status) result = result.filter((b) => b.status === filters.status);
    if (filters.companyId) result = result.filter((b) => b.companyId === filters.companyId);
    return paginate(result, filters.page, filters.pageSize);
  },

  async getBranch(id: number): Promise<Branch> {
    await delay();
    const b = branches.find((x) => x.id === id);
    if (!b) throw new Error('Branch not found');
    return b;
  },

  async createBranch(data: BranchFormData): Promise<Branch> {
    await delay();
    const id = ++nextId.branches;
    const company = companies.find((c) => c.id === data.companyId);
    const branch: Branch = {
      ...data,
      id,
      branchId: `BRN-${String(id).padStart(3, '0')}`,
      companyName: company?.companyName ?? '',
    };
    branches = [branch, ...branches];
    return branch;
  },

  async updateBranch(id: number, data: Partial<BranchFormData>): Promise<Branch> {
    await delay();
    branches = branches.map((b) => {
      if (b.id !== id) return b;
      const company = data.companyId
        ? companies.find((c) => c.id === data.companyId)
        : companies.find((c) => c.id === b.companyId);
      return { ...b, ...data, companyName: company?.companyName ?? b.companyName };
    });
    return branches.find((b) => b.id === id)!;
  },

  async deleteBranch(id: number): Promise<void> {
    await delay();
    branches = branches.filter((b) => b.id !== id);
  },

  // ── Departments ─────────────────────────────────────────────────────────
  async getDepartments(filters: DepartmentFilters = {}): Promise<PaginatedResponse<Department>> {
    await delay();
    let result = [...departments];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (d) =>
          d.departmentName.toLowerCase().includes(q) ||
          d.departmentCode.toLowerCase().includes(q),
      );
    }
    if (filters.status) result = result.filter((d) => d.status === filters.status);
    if (filters.companyId) result = result.filter((d) => d.companyId === filters.companyId);
    if (filters.branchId) result = result.filter((d) => d.branchId === filters.branchId);
    return paginate(result, filters.page, filters.pageSize);
  },

  async getDepartment(id: number): Promise<Department> {
    await delay();
    const d = departments.find((x) => x.id === id);
    if (!d) throw new Error('Department not found');
    return d;
  },

  async createDepartment(data: DepartmentFormData): Promise<Department> {
    await delay();
    const id = ++nextId.departments;
    const company = companies.find((c) => c.id === data.companyId);
    const branch = branches.find((b) => b.id === data.branchId);
    const manager = data.departmentManagerId
      ? employees.find((e) => e.id === data.departmentManagerId)
      : null;
    const dept: Department = {
      ...data,
      id,
      departmentId: `DEP-${String(id).padStart(3, '0')}`,
      companyName: company?.companyName ?? '',
      branchName: branch?.branchName ?? '',
      departmentManagerName: manager ? `${manager.firstName} ${manager.lastName}` : 'Unassigned',
    };
    departments = [dept, ...departments];
    return dept;
  },

  async updateDepartment(id: number, data: Partial<DepartmentFormData>): Promise<Department> {
    await delay();
    departments = departments.map((d) => {
      if (d.id !== id) return d;
      const company = data.companyId
        ? companies.find((c) => c.id === data.companyId)
        : companies.find((c) => c.id === d.companyId);
      const branch = data.branchId
        ? branches.find((b) => b.id === data.branchId)
        : branches.find((b) => b.id === d.branchId);
      const managerId = data.departmentManagerId !== undefined
        ? data.departmentManagerId
        : d.departmentManagerId;
      const manager = managerId ? employees.find((e) => e.id === managerId) : null;
      return {
        ...d,
        ...data,
        companyName: company?.companyName ?? d.companyName,
        branchName: branch?.branchName ?? d.branchName,
        departmentManagerName: manager ? `${manager.firstName} ${manager.lastName}` : 'Unassigned',
      };
    });
    return departments.find((d) => d.id === id)!;
  },

  async deleteDepartment(id: number): Promise<void> {
    await delay();
    departments = departments.filter((d) => d.id !== id);
  },

  // ── Employees ────────────────────────────────────────────────────────────
  async getEmployees(filters: EmployeeFilters = {}): Promise<PaginatedResponse<Employee>> {
    await delay();
    let result = [...employees];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (e) =>
          e.firstName.toLowerCase().includes(q) ||
          e.lastName.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.jobTitle.toLowerCase().includes(q),
      );
    }
    if (filters.status) result = result.filter((e) => e.employmentStatus === filters.status);
    if (filters.companyId) result = result.filter((e) => e.companyId === filters.companyId);
    if (filters.branchId) result = result.filter((e) => e.branchId === filters.branchId);
    if (filters.departmentId) result = result.filter((e) => e.departmentId === filters.departmentId);
    return paginate(result, filters.page, filters.pageSize);
  },

  async getEmployee(id: number): Promise<Employee> {
    await delay();
    const e = employees.find((x) => x.id === id);
    if (!e) throw new Error('Employee not found');
    return e;
  },

  async createEmployee(data: EmployeeFormData): Promise<Employee> {
    await delay();
    const id = ++nextId.employees;
    const company = companies.find((c) => c.id === data.companyId);
    const branch = branches.find((b) => b.id === data.branchId);
    const dept = departments.find((d) => d.id === data.departmentId);
    const manager = data.reportingManagerId
      ? employees.find((e) => e.id === data.reportingManagerId)
      : null;
    const emp: Employee = {
      ...data,
      id,
      employeeId: `EMP-${String(id).padStart(3, '0')}`,
      companyName: company?.companyName ?? '',
      branchName: branch?.branchName ?? '',
      departmentName: dept?.departmentName ?? '',
      reportingManagerName: manager ? `${manager.firstName} ${manager.lastName}` : 'N/A',
    };
    employees = [emp, ...employees];
    return emp;
  },

  async updateEmployee(id: number, data: Partial<EmployeeFormData>): Promise<Employee> {
    await delay();
    employees = employees.map((e) => {
      if (e.id !== id) return e;
      const company = data.companyId
        ? companies.find((c) => c.id === data.companyId)
        : companies.find((c) => c.id === e.companyId);
      const branch = data.branchId
        ? branches.find((b) => b.id === data.branchId)
        : branches.find((b) => b.id === e.branchId);
      const dept = data.departmentId
        ? departments.find((d) => d.id === data.departmentId)
        : departments.find((d) => d.id === e.departmentId);
      const managerId = data.reportingManagerId !== undefined
        ? data.reportingManagerId
        : e.reportingManagerId;
      const manager = managerId ? employees.find((m) => m.id === managerId) : null;
      return {
        ...e,
        ...data,
        companyName: company?.companyName ?? e.companyName,
        branchName: branch?.branchName ?? e.branchName,
        departmentName: dept?.departmentName ?? e.departmentName,
        reportingManagerName: manager ? `${manager.firstName} ${manager.lastName}` : 'N/A',
      };
    });
    return employees.find((e) => e.id === id)!;
  },

  async deleteEmployee(id: number): Promise<void> {
    await delay();
    employees = employees.filter((e) => e.id !== id);
  },
};

// ─── Real API (ready to enable) ────────────────────────────────────────────

const realApi = {
  getStats: () => api.get<OrganizationStats>('/organization/stats').then((r) => r.data),
  getCompanies: (p: CompanyFilters) => api.get<PaginatedResponse<Company>>('/companies', { params: p }).then((r) => r.data),
  getCompany: (id: number) => api.get<Company>(`/companies/${id}`).then((r) => r.data),
  createCompany: (d: CompanyFormData) => api.post<Company>('/companies', d).then((r) => r.data),
  updateCompany: (id: number, d: Partial<CompanyFormData>) => api.put<Company>(`/companies/${id}`, d).then((r) => r.data),
  deleteCompany: (id: number) => api.delete(`/companies/${id}`).then(() => undefined),
  getBranches: (p: BranchFilters) => api.get<PaginatedResponse<Branch>>('/branches', { params: p }).then((r) => r.data),
  getBranch: (id: number) => api.get<Branch>(`/branches/${id}`).then((r) => r.data),
  createBranch: (d: BranchFormData) => api.post<Branch>('/branches', d).then((r) => r.data),
  updateBranch: (id: number, d: Partial<BranchFormData>) => api.put<Branch>(`/branches/${id}`, d).then((r) => r.data),
  deleteBranch: (id: number) => api.delete(`/branches/${id}`).then(() => undefined),
  getDepartments: (p: DepartmentFilters) => api.get<PaginatedResponse<Department>>('/departments', { params: p }).then((r) => r.data),
  getDepartment: (id: number) => api.get<Department>(`/departments/${id}`).then((r) => r.data),
  createDepartment: (d: DepartmentFormData) => api.post<Department>('/departments', d).then((r) => r.data),
  updateDepartment: (id: number, d: Partial<DepartmentFormData>) => api.put<Department>(`/departments/${id}`, d).then((r) => r.data),
  deleteDepartment: (id: number) => api.delete(`/departments/${id}`).then(() => undefined),
  getEmployees: (p: EmployeeFilters) => api.get<PaginatedResponse<Employee>>('/employees', { params: p }).then((r) => r.data),
  getEmployee: (id: number) => api.get<Employee>(`/employees/${id}`).then((r) => r.data),
  createEmployee: (d: EmployeeFormData) => api.post<Employee>('/employees', d).then((r) => r.data),
  updateEmployee: (id: number, d: Partial<EmployeeFormData>) => api.put<Employee>(`/employees/${id}`, d).then((r) => r.data),
  deleteEmployee: (id: number) => api.delete(`/employees/${id}`).then(() => undefined),
};

export const organizationService = USE_MOCK ? mockApi : realApi;
export { companies as mockCompaniesRef, branches as mockBranchesRef, departments as mockDepartmentsRef, employees as mockEmployeesRef };
