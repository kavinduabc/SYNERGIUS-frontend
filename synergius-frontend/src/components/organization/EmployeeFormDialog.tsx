import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Employee, EmployeeFormData, Company, Branch, Department } from '../../types/organization';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface EmployeeFormDialogProps {
  open: boolean;
  employee: Employee | null;
  companies: Company[];
  branches: Branch[];
  departments: Department[];
  employees: Employee[];
  onClose: () => void;
  onSubmit: (data: EmployeeFormData) => Promise<void>;
}

const emptyForm: EmployeeFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  companyId: 0,
  branchId: 0,
  departmentId: 0,
  jobTitle: '',
  reportingManagerId: null,
  joiningDate: new Date().toISOString().split('T')[0],
  employmentStatus: 'Active',
};

function validate(data: EmployeeFormData): Partial<Record<keyof EmployeeFormData, string>> {
  const errors: Partial<Record<keyof EmployeeFormData, string>> = {};
  if (!data.firstName.trim()) errors.firstName = 'First name is required.';
  if (!data.lastName.trim()) errors.lastName = 'Last name is required.';
  if (!data.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Enter a valid email.';
  }
  if (!data.phoneNumber.trim()) errors.phoneNumber = 'Phone number is required.';
  if (!data.companyId) errors.companyId = 'Please select a company.';
  if (!data.branchId) errors.branchId = 'Please select a branch.';
  if (!data.departmentId) errors.departmentId = 'Please select a department.';
  if (!data.jobTitle.trim()) errors.jobTitle = 'Job title is required.';
  if (!data.joiningDate) errors.joiningDate = 'Joining date is required.';
  return errors;
}

export function EmployeeFormDialog({
  open,
  employee,
  companies,
  branches,
  departments,
  employees,
  onClose,
  onSubmit,
}: EmployeeFormDialogProps) {
  const [form, setForm] = useState<EmployeeFormData>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof EmployeeFormData, string>>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (employee) {
        setForm({
          firstName: employee.firstName,
          lastName: employee.lastName,
          email: employee.email,
          phoneNumber: employee.phoneNumber,
          companyId: employee.companyId,
          branchId: employee.branchId,
          departmentId: employee.departmentId,
          jobTitle: employee.jobTitle,
          reportingManagerId: employee.reportingManagerId,
          joiningDate: employee.joiningDate,
          employmentStatus: employee.employmentStatus,
        });
      } else {
        setForm({ ...emptyForm, joiningDate: new Date().toISOString().split('T')[0] });
      }
      setErrors({});
    }
  }, [open, employee]);

  if (!open) return null;

  const filteredBranches = branches.filter((b) => !form.companyId || b.companyId === form.companyId);
  const filteredDepts = departments.filter((d) => !form.branchId || d.branchId === form.branchId);
  const otherEmployees = employees.filter((e) => !employee || e.id !== employee.id);

  const set = (field: keyof EmployeeFormData, value: string | number | null) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === 'companyId') { updated.branchId = 0; updated.departmentId = 0; }
      if (field === 'branchId') { updated.departmentId = 0; }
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
            {employee ? 'Edit Employee' : 'Add New Employee'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Personal Info */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Personal Information</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="First Name *" error={errors.firstName}>
                <input value={form.firstName} onChange={(e) => set('firstName', e.target.value)} className={inputCls(errors.firstName)} placeholder="Alice" />
              </Field>
              <Field label="Last Name *" error={errors.lastName}>
                <input value={form.lastName} onChange={(e) => set('lastName', e.target.value)} className={inputCls(errors.lastName)} placeholder="Johnson" />
              </Field>
              <Field label="Email *" error={errors.email}>
                <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={inputCls(errors.email)} placeholder="alice@company.com" />
              </Field>
              <Field label="Phone Number *" error={errors.phoneNumber}>
                <input value={form.phoneNumber} onChange={(e) => set('phoneNumber', e.target.value)} className={inputCls(errors.phoneNumber)} placeholder="+1-415-555-1001" />
              </Field>
            </div>
          </div>
          {/* Org assignment */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Organization Assignment</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <Field label="Department *" error={errors.departmentId}>
                <select value={form.departmentId || ''} onChange={(e) => set('departmentId', Number(e.target.value))} className={inputCls(errors.departmentId)} disabled={!form.branchId}>
                  <option value="">Select a department</option>
                  {filteredDepts.map((d) => <option key={d.id} value={d.id}>{d.departmentName}</option>)}
                </select>
              </Field>
              <Field label="Job Title *" error={errors.jobTitle}>
                <input value={form.jobTitle} onChange={(e) => set('jobTitle', e.target.value)} className={inputCls(errors.jobTitle)} placeholder="Software Engineer" />
              </Field>
              <Field label="Reporting Manager">
                <select
                  value={form.reportingManagerId ?? ''}
                  onChange={(e) => set('reportingManagerId', e.target.value ? Number(e.target.value) : null)}
                  className={inputCls()}
                >
                  <option value="">None</option>
                  {otherEmployees.map((e) => (
                    <option key={e.id} value={e.id}>{e.firstName} {e.lastName} – {e.jobTitle}</option>
                  ))}
                </select>
              </Field>
              <Field label="Joining Date *" error={errors.joiningDate}>
                <input type="date" value={form.joiningDate} onChange={(e) => set('joiningDate', e.target.value)} className={inputCls(errors.joiningDate)} />
              </Field>
              <Field label="Employment Status">
                <select value={form.employmentStatus} onChange={(e) => set('employmentStatus', e.target.value)} className={inputCls()}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Terminated">Terminated</option>
                </select>
              </Field>
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors disabled:opacity-60 flex items-center gap-2">
              {loading && <LoadingSpinner size="sm" />}
              {employee ? 'Save Changes' : 'Add Employee'}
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
