import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Company, CompanyFormData } from '../../types/organization';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface CompanyFormDialogProps {
  open: boolean;
  company: Company | null;
  onClose: () => void;
  onSubmit: (data: CompanyFormData) => Promise<void>;
}

const CURRENCIES = ['USD', 'EUR', 'GBP', 'SGD', 'AUD', 'JPY', 'CAD', 'INR', 'LKR'];
const TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Los_Angeles', 'America/Denver',
  'Europe/London', 'Europe/Berlin', 'Europe/Paris', 'Asia/Singapore', 'Asia/Tokyo',
  'Asia/Kolkata', 'Asia/Colombo', 'Australia/Sydney', 'Pacific/Auckland',
];

const emptyForm: CompanyFormData = {
  name: '',
  legalName: '',
  registrationNo: '',
  baseCurrency: 'USD',
  timeZone: 'Asia/Colombo',
};

function validate(data: CompanyFormData): Partial<Record<keyof CompanyFormData, string>> {
  const errors: Partial<Record<keyof CompanyFormData, string>> = {};
  if (!data.name.trim()) errors.name = 'Company name is required.';
  if (!data.legalName.trim()) errors.legalName = 'Legal name is required.';
  if (!data.registrationNo.trim()) errors.registrationNo = 'Registration number is required.';
  if (!data.baseCurrency.trim()) errors.baseCurrency = 'Base currency is required.';
  if (!data.timeZone.trim()) errors.timeZone = 'Time zone is required.';
  return errors;
}

export function CompanyFormDialog({ open, company, onClose, onSubmit }: CompanyFormDialogProps) {
  const [form, setForm] = useState<CompanyFormData>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof CompanyFormData, string>>>({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(company ? {
        name: company.name,
        legalName: company.legalName,
        registrationNo: company.registrationNo,
        baseCurrency: company.baseCurrency,
        timeZone: company.timeZone,
      } : { ...emptyForm });
      setErrors({});
      setSubmitError('');
    }
  }, [open, company]);

  if (!open) return null;

  const set = (field: keyof CompanyFormData, value: string) => {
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
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <h2 className="text-lg font-semibold text-gray-900">{company ? 'Edit Company' : 'Add New Company'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors" aria-label="Close">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {submitError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{submitError}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Name *" error={errors.name}>
              <input required maxLength={100} value={form.name} onChange={(e) => set('name', e.target.value)} className={inputCls(errors.name)} placeholder="Company name" />
            </Field>
            <Field label="Legal Name *" error={errors.legalName}>
              <input required maxLength={200} value={form.legalName} onChange={(e) => set('legalName', e.target.value)} className={inputCls(errors.legalName)} placeholder="Registered legal name" />
            </Field>
            <Field label="Registration Number *" error={errors.registrationNo}>
              <input required value={form.registrationNo} onChange={(e) => set('registrationNo', e.target.value)} className={inputCls(errors.registrationNo)} placeholder="Registration number" />
            </Field>
            <Field label="Base Currency *" error={errors.baseCurrency}>
              <select required value={form.baseCurrency} onChange={(e) => set('baseCurrency', e.target.value)} className={inputCls(errors.baseCurrency)}>
                {CURRENCIES.map((currency) => <option key={currency} value={currency}>{currency}</option>)}
              </select>
            </Field>
            <Field label="Time Zone *" error={errors.timeZone}>
              <select required value={form.timeZone} onChange={(e) => set('timeZone', e.target.value)} className={inputCls(errors.timeZone)}>
                {TIMEZONES.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
              </select>
            </Field>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors disabled:opacity-60 flex items-center gap-2">
              {loading && <LoadingSpinner size="sm" />}{company ? 'Save Changes' : 'Create Company'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>{children}{error && <p className="mt-1 text-xs text-red-500">{error}</p>}</div>;
}

function inputCls(error?: string) {
  return `w-full px-3 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 transition-colors ${error ? 'border-red-300 focus:ring-red-500/20 focus:border-red-400' : 'border-gray-200 focus:ring-violet-500/20 focus:border-violet-400'}`;
}
