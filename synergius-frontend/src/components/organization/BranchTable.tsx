import { Eye, Pencil, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import type { Branch } from '../../types/organization';
import { StatusBadge } from './StatusBadge';

interface BranchTableProps {
  branches: Branch[];
  onView: (branch: Branch) => void;
  onEdit: (branch: Branch) => void;
  onToggleStatus: (branch: Branch) => void;
  onDelete: (branch: Branch) => void;
}

export function BranchTable({ branches, onView, onEdit, onToggleStatus, onDelete }: BranchTableProps) {
  if (branches.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-100">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Branch ID</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Branch Name</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Code</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Company</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Email</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Contact</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Status</th>
            <th className="text-right px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {branches.map((branch) => (
            <tr key={branch.id} className="hover:bg-gray-50/70 transition-colors group">
              <td className="px-4 py-3">
                <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                  {branch.branchId}
                </span>
              </td>
              <td className="px-4 py-3 font-semibold text-gray-900">{branch.branchName}</td>
              <td className="px-4 py-3">
                <span className="bg-indigo-50 text-indigo-700 text-xs font-mono font-semibold px-2 py-0.5 rounded">
                  {branch.branchCode}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-600">{branch.companyName}</td>
              <td className="px-4 py-3 text-gray-500">{branch.email}</td>
              <td className="px-4 py-3 text-gray-500">{branch.contactNumber}</td>
              <td className="px-4 py-3"><StatusBadge status={branch.status} /></td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ActionBtn icon={<Eye className="w-4 h-4" />} label="View" onClick={() => onView(branch)} color="text-gray-500 hover:text-blue-600 hover:bg-blue-50" />
                  <ActionBtn icon={<Pencil className="w-4 h-4" />} label="Edit" onClick={() => onEdit(branch)} color="text-gray-500 hover:text-violet-600 hover:bg-violet-50" />
                  <ActionBtn
                    icon={branch.status === 'Active' ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                    label={branch.status === 'Active' ? 'Deactivate' : 'Activate'}
                    onClick={() => onToggleStatus(branch)}
                    color={branch.status === 'Active' ? 'text-gray-500 hover:text-amber-600 hover:bg-amber-50' : 'text-gray-500 hover:text-emerald-600 hover:bg-emerald-50'}
                  />
                  <ActionBtn icon={<Trash2 className="w-4 h-4" />} label="Delete" onClick={() => onDelete(branch)} color="text-gray-500 hover:text-red-600 hover:bg-red-50" />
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
    <button onClick={onClick} title={label} className={`p-1.5 rounded-lg transition-colors ${color}`}>
      {icon}
    </button>
  );
}
