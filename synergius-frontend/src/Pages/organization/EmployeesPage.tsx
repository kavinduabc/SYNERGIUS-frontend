import { useEffect, useState, useCallback } from 'react';
import { Plus, Users } from 'lucide-react';
import type { Employee, EmployeeFilters, EmployeeFormData, Company, Branch, Department } from '../../types/organization';
import { organizationService } from '../../services/organizationService';
import { EmployeeTable } from '../../components/organization/EmployeeTable';
import { EmployeeFormDialog } from '../../components/organization/EmployeeFormDialog';
import { DetailDrawer } from '../../components/organization/DetailDrawer';
import { OrganizationFilters } from '../../components/organization/OrganizationFilters';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Pagination } from '../../components/ui/Pagination';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { ToastContainer, useToast } from '../../components/ui/Toast';

const PAGE_SIZE = 10;

export function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<EmployeeFilters>({ page: 1, pageSize: PAGE_SIZE });

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [viewing, setViewing] = useState<Employee | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Employee | null>(null);

  const toast = useToast();

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      organizationService.getEmployees(filters),
      organizationService.getCompanies({ pageSize: 100 }),
      organizationService.getBranches({ pageSize: 100 }),
      organizationService.getDepartments({ pageSize: 100 }),
    ]).then(([empRes, companyRes, branchRes, deptRes]) => {
      setEmployees(empRes.data);
      setTotal(empRes.total);
      setCompanies(companyRes.data);
      setBranches(branchRes.data);
      setDepartments(deptRes.data);
      setLoading(false);
    });
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (data: EmployeeFormData) => {
    await organizationService.createEmployee(data);
    toast.success('Employee added', `${data.firstName} ${data.lastName} has been added.`);
    load();
  };

  const handleEdit = async (data: EmployeeFormData) => {
    if (!editing) return;
    await organizationService.updateEmployee(editing.id, data);
    toast.success('Employee updated', `${data.firstName} ${data.lastName} has been saved.`);
    load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await organizationService.deleteEmployee(deleteTarget.id);
    toast.success('Employee removed', `${deleteTarget.firstName} ${deleteTarget.lastName} has been removed.`);
    setDeleteTarget(null);
    load();
  };

  const handleToggleStatus = async () => {
    if (!toggleTarget) return;
    const newStatus = toggleTarget.employmentStatus === 'Active' ? 'Inactive' : 'Active';
    await organizationService.updateEmployee(toggleTarget.id, { employmentStatus: newStatus });
    toast.success(`Employee ${newStatus === 'Active' ? 'activated' : 'deactivated'}`, `${toggleTarget.firstName} ${toggleTarget.lastName} is now ${newStatus}.`);
    setToggleTarget(null);
    load();
  };

  const companyOptions = companies.map((c) => ({ value: String(c.id), label: c.name }));
  const deptOptions = departments.map((d) => ({ value: String(d.id), label: d.departmentName }));

  return (
    <div className="space-y-5">
      <OrganizationFilters
        searchValue={filters.search ?? ''}
        onSearchChange={(s) => setFilters((f) => ({ ...f, search: s, page: 1 }))}
        searchPlaceholder="Search employees by name, email or job title..."
        filters={[
          {
            label: 'All Statuses',
            value: filters.status ?? '',
            options: [
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' },
              { value: 'On Leave', label: 'On Leave' },
              { value: 'Terminated', label: 'Terminated' },
            ],
            onChange: (v) => setFilters((f) => ({ ...f, status: v as EmployeeFilters['status'], page: 1 })),
          },
          {
            label: 'All Companies',
            value: filters.companyId ? String(filters.companyId) : '',
            options: companyOptions,
            onChange: (v) => setFilters((f) => ({ ...f, companyId: v ? Number(v) : '', page: 1 })),
          },
          {
            label: 'All Departments',
            value: filters.departmentId ? String(filters.departmentId) : '',
            options: deptOptions,
            onChange: (v) => setFilters((f) => ({ ...f, departmentId: v ? Number(v) : '', page: 1 })),
          },
        ]}
        rightSlot={
          <button
            onClick={() => { setEditing(null); setFormOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="whitespace-nowrap">Add Employee</span>
          </button>
        }
      />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        {loading ? (
          <PageLoader />
        ) : employees.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No employees found"
            description={filters.search ? 'Try adjusting your search or filters.' : 'Add your first employee to get started.'}
            action={
              <button
                onClick={() => { setEditing(null); setFormOpen(true); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Employee
              </button>
            }
          />
        ) : (
          <div className="p-1">
            <EmployeeTable
              employees={employees}
              onView={(e) => setViewing(e)}
              onEdit={(e) => { setEditing(e); setFormOpen(true); }}
              onToggleStatus={(e) => setToggleTarget(e)}
              onDelete={(e) => setDeleteTarget(e)}
            />
          </div>
        )}
        {total > PAGE_SIZE && !loading && (
          <div className="px-4 pb-4">
            <Pagination page={filters.page ?? 1} pageSize={PAGE_SIZE} total={total} onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))} />
          </div>
        )}
      </div>

      <EmployeeFormDialog
        open={formOpen}
        employee={editing}
        companies={companies}
        branches={branches}
        departments={departments}
        employees={employees}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSubmit={editing ? handleEdit : handleCreate}
      />
      <DetailDrawer open={!!viewing} item={viewing} onClose={() => setViewing(null)} />
      <ConfirmDialog
        open={!!deleteTarget}
        title="Remove Employee"
        message={`Are you sure you want to remove "${deleteTarget?.firstName} ${deleteTarget?.lastName}"?`}
        confirmLabel="Remove"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <ConfirmDialog
        open={!!toggleTarget}
        title={toggleTarget?.employmentStatus === 'Active' ? 'Deactivate Employee' : 'Activate Employee'}
        message={`Are you sure you want to ${toggleTarget?.employmentStatus === 'Active' ? 'deactivate' : 'activate'} "${toggleTarget?.firstName} ${toggleTarget?.lastName}"?`}
        confirmLabel={toggleTarget?.employmentStatus === 'Active' ? 'Deactivate' : 'Activate'}
        variant={toggleTarget?.employmentStatus === 'Active' ? 'warning' : 'info'}
        onConfirm={handleToggleStatus}
        onCancel={() => setToggleTarget(null)}
      />
      <ToastContainer toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  );
}
