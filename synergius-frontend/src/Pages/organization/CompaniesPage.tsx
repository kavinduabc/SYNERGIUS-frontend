import { useEffect, useState, useCallback } from 'react';
import { Plus, Building2 } from 'lucide-react';
import type { Company, CompanyFilters, CompanyFormData } from '../../types/organization';
import {
  createCompany,
  deleteCompany,
  getAllCompanies,
  getCompanyById,
  updateCompany,
} from '../../services/Organization/company';
import { CompanyTable } from '../../components/organization/CompanyTable';
import { CompanyFormDialog } from '../../components/organization/CompanyFormDialog';
import { DetailDrawer } from '../../components/organization/DetailDrawer';
import { OrganizationFilters } from '../../components/organization/OrganizationFilters';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Pagination } from '../../components/ui/Pagination';
import { PageLoader } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { ToastContainer, useToast } from '../../components/ui/Toast';

const PAGE_SIZE = 10;

export function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<CompanyFilters>({ page: 1, pageSize: PAGE_SIZE });

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Company | null>(null);
  const [viewing, setViewing] = useState<Company | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Company | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Company | null>(null);

  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const allCompanies = await getAllCompanies();
      const query = filters.search?.trim().toLocaleLowerCase();
      const filtered = allCompanies.filter((company) => {
        const matchesSearch = !query || [
          company.name,
          company.legalName,
          company.registrationNo,
        ].some((value) => value?.toLocaleLowerCase().includes(query));
        return matchesSearch && (!filters.status || company.status === filters.status);
      });
      const page = filters.page ?? 1;
      setCompanies(filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
      setTotal(filtered.length);
    } catch {
      toast.error('Could not load companies', 'Check the API connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (data: CompanyFormData) => {
    try {
      await createCompany(data);
      toast.success('Company created', `${data.name} has been added.`);
      await load();
    } catch (error) {
      toast.error('Could not create company', getErrorMessage(error));
      throw error;
    }
  };

  const handleEdit = async (data: CompanyFormData) => {
    if (!editing) return;
    try {
      await updateCompany(editing.id, data);
      toast.success('Company updated', `${data.name} has been saved.`);
      await load();
    } catch (error) {
      toast.error('Could not update company', getErrorMessage(error));
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCompany(deleteTarget.id);
      toast.success('Company deleted', `${deleteTarget.name} has been removed.`);
      setDeleteTarget(null);
      await load();
    } catch (error) {
      toast.error('Could not delete company', getErrorMessage(error));
    }
  };

  const handleToggleStatus = async () => {
    if (!toggleTarget) return;
    const newStatus = toggleTarget.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await updateCompany(toggleTarget.id, { status: newStatus });
      toast.success(
        `Company ${newStatus === 'Active' ? 'activated' : 'deactivated'}`,
        `${toggleTarget.name} is now ${newStatus}.`,
      );
      setToggleTarget(null);
      await load();
    } catch (error) {
      toast.error('Could not update company status', getErrorMessage(error));
    }
  };

  const openCompanyDetails = async (company: Company) => {
    try {
      setViewing(await getCompanyById(company.id));
    } catch (error) {
      toast.error('Could not load company details', getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-5">
      <OrganizationFilters
        searchValue={filters.search ?? ''}
        onSearchChange={(s) => setFilters((f) => ({ ...f, search: s, page: 1 }))}
        searchPlaceholder="Search companies by name, email or reg. number..."
        filters={[
          {
            label: 'All Statuses',
            value: filters.status ?? '',
            options: [{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }],
            onChange: (v) => setFilters((f) => ({ ...f, status: v as CompanyFilters['status'], page: 1 })),
          },
        ]}
        rightSlot={
          <button
            onClick={() => { setEditing(null); setFormOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="whitespace-nowrap">Add Company</span>
          </button>
        }
      />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        {loading ? (
          <PageLoader />
        ) : companies.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No companies found"
            description={filters.search ? 'Try adjusting your search or filters.' : 'Create your first company to get started.'}
            action={
              <button
                onClick={() => { setEditing(null); setFormOpen(true); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Company
              </button>
            }
          />
        ) : (
          <div className="p-1">
            <CompanyTable
              companies={companies}
              onView={openCompanyDetails}
              onEdit={(c) => { setEditing(c); setFormOpen(true); }}
              onToggleStatus={(c) => setToggleTarget(c)}
              onDelete={(c) => setDeleteTarget(c)}
            />
          </div>
        )}
        {total > PAGE_SIZE && !loading && (
          <div className="px-4 pb-4">
            <Pagination
              page={filters.page ?? 1}
              pageSize={PAGE_SIZE}
              total={total}
              onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
            />
          </div>
        )}
      </div>

      <CompanyFormDialog
        open={formOpen}
        company={editing}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSubmit={editing ? handleEdit : handleCreate}
      />
      <DetailDrawer open={!!viewing} item={viewing} onClose={() => setViewing(null)} />
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Company"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <ConfirmDialog
        open={!!toggleTarget}
        title={toggleTarget?.status === 'Active' ? 'Deactivate Company' : 'Activate Company'}
        message={`Are you sure you want to ${toggleTarget?.status === 'Active' ? 'deactivate' : 'activate'} "${toggleTarget?.name}"?`}
        confirmLabel={toggleTarget?.status === 'Active' ? 'Deactivate' : 'Activate'}
        variant={toggleTarget?.status === 'Active' ? 'warning' : 'info'}
        onConfirm={handleToggleStatus}
        onCancel={() => setToggleTarget(null)}
      />
      <ToastContainer toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  );
}

function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = error.response;
    if (typeof response === 'object' && response !== null && 'data' in response) {
      const data = response.data;
      if (typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string') {
        return data.message;
      }
    }
  }
  return error instanceof Error ? error.message : 'Please try again.';
}
