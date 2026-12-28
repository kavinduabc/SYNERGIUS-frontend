import { Eye, Pencil, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import type { Department } from '../../types/organization';
import { StatusBadge } from './StatusBadge';

interface DepartmentTableProps {
  departments: Department[];
  onView: (dept: Department) => void;
  onEdit: (dept: Department) => void;
  onToggleStatus: (dept: Department) => void;
  onDelete: (dept: Department) => void;
}

export function DepartmentTable({
  departments,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
}: DepartmentTableProps) {
  if (departments.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-100">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Dept. ID</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Department</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Code</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Company</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Branch</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Manager</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Status</th>
            <th className="text-right px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {departments.map((dept) => (
            <tr key={dept.id} className="hover:bg-gray-50/70 transition-colors group">
              <td className="px-4 py-3">
                <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                  {dept.departmentId}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="font-semibold text-gray-900">{dept.departmentName}</div>
                {dept.description && (
                  <div className="text-xs text-gray-400 mt-0.5 truncate max-w-48">{dept.description}</div>
                )}
              </td>
              <td className="px-4 py-3">
                <span className="bg-amber-50 text-amber-700 text-xs font-mono font-semibold px-2 py-0.5 rounded">
                  {dept.departmentCode}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-600">{dept.companyName}</td>
              <td className="px-4 py-3 text-gray-600">{dept.branchName}</td>
              <td className="px-4 py-3">
                {dept.departmentManagerName === 'Unassigned' ? (
                  <span className="text-gray-400 text-xs italic">Unassigned</span>
                ) : (
                  <span className="text-gray-700">{dept.departmentManagerName}</span>
                )}
              </td>
              <td className="px-4 py-3"><StatusBadge status={dept.status} /></td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ActionBtn icon={<Eye className="w-4 h-4" />} label="View" onClick={() => onView(dept)} color="text-gray-500 hover:text-blue-600 hover:bg-blue-50" />
                  <ActionBtn icon={<Pencil className="w-4 h-4" />} label="Edit" onClick={() => onEdit(dept)} color="text-gray-500 hover:text-violet-600 hover:bg-violet-50" />
                  <ActionBtn
                    icon={dept.status === 'Active' ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                    label={dept.status === 'Active' ? 'Deactivate' : 'Activate'}
                    onClick={() => onToggleStatus(dept)}
                    color={dept.status === 'Active' ? 'text-gray-500 hover:text-amber-600 hover:bg-amber-50' : 'text-gray-500 hover:text-emerald-600 hover:bg-emerald-50'}
                  />
                  <ActionBtn icon={<Trash2 className="w-4 h-4" />} label="Delete" onClick={() => onDelete(dept)} color="text-gray-500 hover:text-red-600 hover:bg-red-50" />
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
