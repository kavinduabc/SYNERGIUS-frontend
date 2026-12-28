import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Branch, BranchFormData, Company } from '../../types/organization';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface BranchFormDialogProps {
  open: boolean;
  branch: Branch | null;
  companies: Company[];
  onClose: () => void;
  onSubmit: (data: BranchFormData) => Promise<void>;
}

const emptyForm: BranchFormData = {
  branchName: '',
  branchCode: '',
  companyId: 0,
  address: '',
  contactNumber: '',
  email: '',
  status: 'Active',
};

function validate(data: BranchFormData): Partial<Record<keyof BranchFormData, string>> {
  const errors: Partial<Record<keyof BranchFormData, string>> = {};
  if (!data.branchName.trim()) errors.branchName = 'Branch name is required.';
  if (!data.branchCode.trim()) errors.branchCode = 'Branch code is required.';
  if (!data.companyId) errors.companyId = 'Please select a company.';
  if (!data.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Enter a valid email.';
  }
  if (!data.contactNumber.trim()) errors.contactNumber = 'Contact number is required.';
  if (!data.address.trim()) errors.address = 'Address is required.';
  return errors;
}

export function BranchFormDialog({ open, branch, companies, onClose, onSubmit }: BranchFormDialogProps) {
  const [form, setForm] = useState<BranchFormData>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof BranchFormData, string>>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (branch) {
        setForm({ branchName: branch.branchName, branchCode: branch.branchCode, companyId: branch.companyId, address: branch.address, contactNumber: branch.contactNumber, email: branch.email, status: branch.status });
      } else {
        setForm({ ...emptyForm });
      }
      setErrors({});
    }
  }, [open, branch]);

  if (!open) return null;

  const set = (field: keyof BranchFormData, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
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
            {branch ? 'Edit Branch' : 'Add New Branch'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Branch Name *" error={errors.branchName}>
              <input value={form.branchName} onChange={(e) => set('branchName', e.target.value)} className={inputCls(errors.branchName)} placeholder="New York HQ" />
            </Field>
            <Field label="Branch Code *" error={errors.branchCode}>
              <input value={form.branchCode} onChange={(e) => set('branchCode', e.target.value.toUpperCase())} className={inputCls(errors.branchCode)} placeholder="NY-HQ" />
            </Field>
            <Field label="Company *" error={errors.companyId}>
              <select value={form.companyId || ''} onChange={(e) => set('companyId', Number(e.target.value))} className={inputCls(errors.companyId)}>
                <option value="">Select a company</option>
                {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Email *" error={errors.email}>
              <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={inputCls(errors.email)} placeholder="branch@company.com" />
            </Field>
            <Field label="Contact Number *" error={errors.contactNumber}>
              <input value={form.contactNumber} onChange={(e) => set('contactNumber', e.target.value)} className={inputCls(errors.contactNumber)} placeholder="+1-212-555-0101" />
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={(e) => set('status', e.target.value)} className={inputCls()}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </Field>
          </div>
          <Field label="Address *" error={errors.address}>
            <textarea value={form.address} onChange={(e) => set('address', e.target.value)} rows={2} className={inputCls(errors.address) + ' resize-none'} placeholder="123 Main Street, City, State, ZIP" />
          </Field>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors disabled:opacity-60 flex items-center gap-2">
              {loading && <LoadingSpinner size="sm" />}
              {branch ? 'Save Changes' : 'Create Branch'}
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
