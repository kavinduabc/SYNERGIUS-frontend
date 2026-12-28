import { useEffect, useState, useCallback } from 'react';
import { Plus, LayoutGrid } from 'lucide-react';
import type { Department, DepartmentFilters, DepartmentFormData, Company, Branch, Employee } from '../../types/organization';
import { organizationService } from '../../services/organizationService';
import { DepartmentTable } from '../../components/organization/DepartmentTable';
import { DepartmentFormDialog } from '../../components/organization/DepartmentFormDialog';
import { DetailDrawer } from '../../components/organization/DetailDrawer';
import { OrganizationFilters } from '../../components/organization/OrganizationFilters';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Pagination } from '../../components/ui/Pagination';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { ToastContainer, useToast } from '../../components/ui/Toast';

const PAGE_SIZE = 10;

export function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<DepartmentFilters>({ page: 1, pageSize: PAGE_SIZE });

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [viewing, setViewing] = useState<Department | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Department | null>(null);

  const toast = useToast();

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      organizationService.getDepartments(filters),
      organizationService.getCompanies({ pageSize: 100 }),
      organizationService.getBranches({ pageSize: 100 }),
      organizationService.getEmployees({ pageSize: 100 }),
    ]).then(([deptRes, companyRes, branchRes, empRes]) => {
      setDepartments(deptRes.data);
      setTotal(deptRes.total);
      setCompanies(companyRes.data);
      setBranches(branchRes.data);
      setEmployees(empRes.data);
      setLoading(false);
    });
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (data: DepartmentFormData) => {
    await organizationService.createDepartment(data);
    toast.success('Department created', `${data.departmentName} has been added.`);
    load();
  };

  const handleEdit = async (data: DepartmentFormData) => {
    if (!editing) return;
    await organizationService.updateDepartment(editing.id, data);
    toast.success('Department updated', `${data.departmentName} has been saved.`);
    load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await organizationService.deleteDepartment(deleteTarget.id);
    toast.success('Department deleted', `${deleteTarget.departmentName} has been removed.`);
    setDeleteTarget(null);
    load();
  };

  const handleToggleStatus = async () => {
    if (!toggleTarget) return;
    const newStatus = toggleTarget.status === 'Active' ? 'Inactive' : 'Active';
    await organizationService.updateDepartment(toggleTarget.id, { status: newStatus });
    toast.success(`Department ${newStatus === 'Active' ? 'activated' : 'deactivated'}`, `${toggleTarget.departmentName} is now ${newStatus}.`);
    setToggleTarget(null);
    load();
  };

  const companyOptions = companies.map((c) => ({ value: String(c.id), label: c.name }));

  return (
    <div className="space-y-5">
      <OrganizationFilters
        searchValue={filters.search ?? ''}
        onSearchChange={(s) => setFilters((f) => ({ ...f, search: s, page: 1 }))}
        searchPlaceholder="Search departments by name or code..."
        filters={[
          {
            label: 'All Statuses',
            value: filters.status ?? '',
            options: [{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }],
            onChange: (v) => setFilters((f) => ({ ...f, status: v as DepartmentFilters['status'], page: 1 })),
          },
          {
            label: 'All Companies',
            value: filters.companyId ? String(filters.companyId) : '',
            options: companyOptions,
            onChange: (v) => setFilters((f) => ({ ...f, companyId: v ? Number(v) : '', page: 1 })),
          },
        ]}
        rightSlot={
          <button
            onClick={() => { setEditing(null); setFormOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="whitespace-nowrap">Add Department</span>
          </button>
        }
      />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        {loading ? (
          <PageLoader />
        ) : departments.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title="No departments found"
            description={filters.search ? 'Try adjusting your search or filters.' : 'Create your first department to get started.'}
            action={
              <button
                onClick={() => { setEditing(null); setFormOpen(true); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Department
              </button>
            }
          />
        ) : (
          <div className="p-1">
            <DepartmentTable
              departments={departments}
              onView={(d) => setViewing(d)}
              onEdit={(d) => { setEditing(d); setFormOpen(true); }}
              onToggleStatus={(d) => setToggleTarget(d)}
              onDelete={(d) => setDeleteTarget(d)}
            />
          </div>
        )}
        {total > PAGE_SIZE && !loading && (
          <div className="px-4 pb-4">
            <Pagination page={filters.page ?? 1} pageSize={PAGE_SIZE} total={total} onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))} />
          </div>
        )}
      </div>

      <DepartmentFormDialog
        open={formOpen}
        department={editing}
        companies={companies}
        branches={branches}
        employees={employees}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSubmit={editing ? handleEdit : handleCreate}
      />
      <DetailDrawer open={!!viewing} item={viewing} onClose={() => setViewing(null)} />
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Department"
        message={`Are you sure you want to delete "${deleteTarget?.departmentName}"?`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <ConfirmDialog
        open={!!toggleTarget}
        title={toggleTarget?.status === 'Active' ? 'Deactivate Department' : 'Activate Department'}
        message={`Are you sure you want to ${toggleTarget?.status === 'Active' ? 'deactivate' : 'activate'} "${toggleTarget?.departmentName}"?`}
        confirmLabel={toggleTarget?.status === 'Active' ? 'Deactivate' : 'Activate'}
        variant={toggleTarget?.status === 'Active' ? 'warning' : 'info'}
        onConfirm={handleToggleStatus}
        onCancel={() => setToggleTarget(null)}
      />
      <ToastContainer toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  );
}
