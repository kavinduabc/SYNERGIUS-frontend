import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Department, DepartmentFormData, Company, Branch, Employee } from '../../types/organization';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface DepartmentFormDialogProps {
  open: boolean;
  department: Department | null;
  companies: Company[];
  branches: Branch[];
  employees: Employee[];
  onClose: () => void;
  onSubmit: (data: DepartmentFormData) => Promise<void>;
}

const emptyForm: DepartmentFormData = {
  departmentName: '',
  departmentCode: '',
  companyId: 0,
  branchId: 0,
  departmentManagerId: null,
  description: '',
  status: 'Active',
};

function validate(data: DepartmentFormData): Partial<Record<keyof DepartmentFormData, string>> {
  const errors: Partial<Record<keyof DepartmentFormData, string>> = {};
  if (!data.departmentName.trim()) errors.departmentName = 'Department name is required.';
  if (!data.departmentCode.trim()) errors.departmentCode = 'Department code is required.';
  if (!data.companyId) errors.companyId = 'Please select a company.';
  if (!data.branchId) errors.branchId = 'Please select a branch.';
  return errors;
}

export function DepartmentFormDialog({
  open,
  department,
  companies,
  branches,
  employees,
  onClose,
  onSubmit,
}: DepartmentFormDialogProps) {
  const [form, setForm] = useState<DepartmentFormData>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof DepartmentFormData, string>>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (department) {
        setForm({
          departmentName: department.departmentName,
          departmentCode: department.departmentCode,
          companyId: department.companyId,
          branchId: department.branchId,
          departmentManagerId: department.departmentManagerId,
          description: department.description,
          status: department.status,
        });
      } else {
        setForm({ ...emptyForm });
      }
      setErrors({});
    }
  }, [open, department]);

  if (!open) return null;

  const filteredBranches = branches.filter((b) => !form.companyId || b.companyId === form.companyId);

  const set = (field: keyof DepartmentFormData, value: string | number | null) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      // Reset branch when company changes
      if (field === 'companyId') updated.branchId = 0;
      return updated;
    });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    try {
      await onSubmit(form);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <h2 className="text-lg font-semibold text-gray-900">
            {department ? 'Edit Department' : 'Add New Department'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Department Name *" error={errors.departmentName}>
              <input value={form.departmentName} onChange={(e) => set('departmentName', e.target.value)} className={inputCls(errors.departmentName)} placeholder="Engineering" />
            </Field>
            <Field label="Department Code *" error={errors.departmentCode}>
              <input value={form.departmentCode} onChange={(e) => set('departmentCode', e.target.value.toUpperCase())} className={inputCls(errors.departmentCode)} placeholder="ENG" />
            </Field>
            <Field label="Company *" error={errors.companyId}>
              <select value={form.companyId || ''} onChange={(e) => set('companyId', Number(e.target.value))} className={inputCls(errors.companyId)}>
                <option value="">Select a company</option>
                {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Branch *" error={errors.branchId}>
              <select value={form.branchId || ''} onChange={(e) => set('branchId', Number(e.target.value))} className={inputCls(errors.branchId)} disabled={!form.companyId}>
                <option value="">Select a branch</option>
                {filteredBranches.map((b) => <option key={b.id} value={b.id}>{b.branchName}</option>)}
              </select>
            </Field>
            <Field label="Department Manager">
              <select
                value={form.departmentManagerId ?? ''}
                onChange={(e) => set('departmentManagerId', e.target.value ? Number(e.target.value) : null)}
                className={inputCls()}
              >
                <option value="">Unassigned</option>
                {employees.filter((e) => e.employmentStatus === 'Active').map((e) => (
                  <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
                ))}
              </select>
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={(e) => set('status', e.target.value)} className={inputCls()}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </Field>
          </div>
          <Field label="Description">
            <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={2} className={inputCls() + ' resize-none'} placeholder="Brief description of this department's function..." />
          </Field>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors disabled:opacity-60 flex items-center gap-2">
              {loading && <LoadingSpinner size="sm" />}
              {department ? 'Save Changes' : 'Create Department'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function inputCls(error?: string) {
  return `w-full px-3 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 transition-colors ${
    error ? 'border-red-300 focus:ring-red-500/20 focus:border-red-400' : 'border-gray-200 focus:ring-violet-500/20 focus:border-violet-400'
  }`;
}
