import { Eye, Pencil, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import type { Company } from '../../types/organization';
import { StatusBadge } from './StatusBadge';

interface CompanyTableProps {
  companies: Company[];
  onView: (company: Company) => void;
  onEdit: (company: Company) => void;
  onToggleStatus: (company: Company) => void;
  onDelete: (company: Company) => void;
}

export function CompanyTable({
  companies,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
}: CompanyTableProps) {
  if (companies.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-100">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Name</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Legal Name</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Registration Number</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Currency</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Time Zone</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Status</th>
            <th className="text-right px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {companies.map((company) => (
            <tr key={company.id} className="hover:bg-gray-50/70 transition-colors group">
              <td className="px-4 py-3">
                <div className="font-semibold text-gray-900">{company.name}</div>
              </td>
              <td className="px-4 py-3 text-gray-600">{company.legalName}</td>
              <td className="px-4 py-3 text-gray-500 font-mono text-xs">{company.registrationNo}</td>
              <td className="px-4 py-3">
                <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded">
                  {company.baseCurrency}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-600">{company.timeZone}</td>
              <td className="px-4 py-3"><StatusBadge status={company.status} /></td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ActionBtn icon={<Eye className="w-4 h-4" />} label="View" onClick={() => onView(company)} color="text-gray-500 hover:text-blue-600 hover:bg-blue-50" />
                  <ActionBtn icon={<Pencil className="w-4 h-4" />} label="Edit" onClick={() => onEdit(company)} color="text-gray-500 hover:text-violet-600 hover:bg-violet-50" />
                  <ActionBtn
                    icon={company.status === 'Active' ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                    label={company.status === 'Active' ? 'Deactivate' : 'Activate'}
                    onClick={() => onToggleStatus(company)}
                    color={company.status === 'Active' ? 'text-gray-500 hover:text-amber-600 hover:bg-amber-50' : 'text-gray-500 hover:text-emerald-600 hover:bg-emerald-50'}
                  />
                  <ActionBtn icon={<Trash2 className="w-4 h-4" />} label="Delete" onClick={() => onDelete(company)} color="text-gray-500 hover:text-red-600 hover:bg-red-50" />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface ActionBtnProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  color: string;
}

function ActionBtn({ icon, label, onClick, color }: ActionBtnProps) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`p-1.5 rounded-lg transition-colors ${color}`}
    >
      {icon}
    </button>
  );
}
