import { useEffect, useState, useCallback } from 'react';
import { Plus, GitBranch } from 'lucide-react';
import type { Branch, BranchFilters, BranchFormData, Company } from '../../types/organization';
import { organizationService } from '../../services/organizationService';
import { BranchTable } from '../../components/organization/BranchTable';
import { BranchFormDialog } from '../../components/organization/BranchFormDialog';
import { DetailDrawer } from '../../components/organization/DetailDrawer';
import { OrganizationFilters } from '../../components/organization/OrganizationFilters';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Pagination } from '../../components/ui/Pagination';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { ToastContainer, useToast } from '../../components/ui/Toast';

const PAGE_SIZE = 10;

export function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<BranchFilters>({ page: 1, pageSize: PAGE_SIZE });

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [viewing, setViewing] = useState<Branch | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Branch | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Branch | null>(null);

  const toast = useToast();

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      organizationService.getBranches(filters),
      organizationService.getCompanies({ pageSize: 100 }),
    ]).then(([branchRes, companyRes]) => {
      setBranches(branchRes.data);
      setTotal(branchRes.total);
      setCompanies(companyRes.data);
      setLoading(false);
    });
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (data: BranchFormData) => {
    await organizationService.createBranch(data);
    toast.success('Branch created', `${data.branchName} has been added.`);
    load();
  };

  const handleEdit = async (data: BranchFormData) => {
    if (!editing) return;
    await organizationService.updateBranch(editing.id, data);
    toast.success('Branch updated', `${data.branchName} has been saved.`);
    load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await organizationService.deleteBranch(deleteTarget.id);
    toast.success('Branch deleted', `${deleteTarget.branchName} has been removed.`);
    setDeleteTarget(null);
    load();
  };

  const handleToggleStatus = async () => {
    if (!toggleTarget) return;
    const newStatus = toggleTarget.status === 'Active' ? 'Inactive' : 'Active';
    await organizationService.updateBranch(toggleTarget.id, { status: newStatus });
    toast.success(`Branch ${newStatus === 'Active' ? 'activated' : 'deactivated'}`, `${toggleTarget.branchName} is now ${newStatus}.`);
    setToggleTarget(null);
    load();
  };

  const companyOptions = companies.map((c) => ({ value: String(c.id), label: c.name }));

  return (
    <div className="space-y-5">
      <OrganizationFilters
        searchValue={filters.search ?? ''}
        onSearchChange={(s) => setFilters((f) => ({ ...f, search: s, page: 1 }))}
        searchPlaceholder="Search branches by name, code or email..."
        filters={[
          {
            label: 'All Statuses',
            value: filters.status ?? '',
            options: [{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }],
            onChange: (v) => setFilters((f) => ({ ...f, status: v as BranchFilters['status'], page: 1 })),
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
            <span className="whitespace-nowrap">Add Branch</span>
          </button>
        }
      />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        {loading ? (
          <PageLoader />
        ) : branches.length === 0 ? (
          <EmptyState
            icon={GitBranch}
            title="No branches found"
            description={filters.search ? 'Try adjusting your search or filters.' : 'Create your first branch to get started.'}
            action={
              <button
                onClick={() => { setEditing(null); setFormOpen(true); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Branch
              </button>
            }
          />
        ) : (
          <div className="p-1">
            <BranchTable
              branches={branches}
              onView={(b) => setViewing(b)}
              onEdit={(b) => { setEditing(b); setFormOpen(true); }}
              onToggleStatus={(b) => setToggleTarget(b)}
              onDelete={(b) => setDeleteTarget(b)}
            />
          </div>
        )}
        {total > PAGE_SIZE && !loading && (
          <div className="px-4 pb-4">
            <Pagination page={filters.page ?? 1} pageSize={PAGE_SIZE} total={total} onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))} />
          </div>
        )}
      </div>

      <BranchFormDialog
        open={formOpen}
        branch={editing}
        companies={companies}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSubmit={editing ? handleEdit : handleCreate}
      />
      <DetailDrawer open={!!viewing} item={viewing} onClose={() => setViewing(null)} />
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Branch"
        message={`Are you sure you want to delete "${deleteTarget?.branchName}"?`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <ConfirmDialog
        open={!!toggleTarget}
        title={toggleTarget?.status === 'Active' ? 'Deactivate Branch' : 'Activate Branch'}
        message={`Are you sure you want to ${toggleTarget?.status === 'Active' ? 'deactivate' : 'activate'} "${toggleTarget?.branchName}"?`}
        confirmLabel={toggleTarget?.status === 'Active' ? 'Deactivate' : 'Activate'}
        variant={toggleTarget?.status === 'Active' ? 'warning' : 'info'}
        onConfirm={handleToggleStatus}
        onCancel={() => setToggleTarget(null)}
      />
      <ToastContainer toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  );
}
