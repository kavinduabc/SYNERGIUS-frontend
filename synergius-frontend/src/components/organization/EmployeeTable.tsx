import { Eye, Pencil, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import type { Employee } from '../../types/organization';
import { StatusBadge } from './StatusBadge';

interface EmployeeTableProps {
  employees: Employee[];
  onView: (emp: Employee) => void;
  onEdit: (emp: Employee) => void;
  onToggleStatus: (emp: Employee) => void;
  onDelete: (emp: Employee) => void;
}

export function EmployeeTable({
  employees,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
}: EmployeeTableProps) {
  if (employees.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-100">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Emp. ID</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Name</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Email</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Job Title</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Department</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Branch</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Joining Date</th>
            <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Status</th>
            <th className="text-right px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {employees.map((emp) => (
            <tr key={emp.id} className="hover:bg-gray-50/70 transition-colors group">
              <td className="px-4 py-3">
                <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                  {emp.employeeId}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {emp.firstName[0]}{emp.lastName[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">
                      {emp.firstName} {emp.lastName}
                    </div>
                    <div className="text-xs text-gray-400">{emp.phoneNumber}</div>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-gray-500">{emp.email}</td>
              <td className="px-4 py-3">
                <span className="text-gray-700 font-medium">{emp.jobTitle}</span>
              </td>
              <td className="px-4 py-3 text-gray-600">{emp.departmentName}</td>
              <td className="px-4 py-3 text-gray-500">{emp.branchName}</td>
              <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                {new Date(emp.joiningDate).toLocaleDateString('en-US', {
                  year: 'numeric', month: 'short', day: 'numeric',
                })}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={emp.employmentStatus} />
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ActionBtn icon={<Eye className="w-4 h-4" />} label="View" onClick={() => onView(emp)} color="text-gray-500 hover:text-blue-600 hover:bg-blue-50" />
                  <ActionBtn icon={<Pencil className="w-4 h-4" />} label="Edit" onClick={() => onEdit(emp)} color="text-gray-500 hover:text-violet-600 hover:bg-violet-50" />
                  <ActionBtn
                    icon={emp.employmentStatus === 'Active' ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                    label={emp.employmentStatus === 'Active' ? 'Deactivate' : 'Activate'}
                    onClick={() => onToggleStatus(emp)}
                    color={emp.employmentStatus === 'Active' ? 'text-gray-500 hover:text-amber-600 hover:bg-amber-50' : 'text-gray-500 hover:text-emerald-600 hover:bg-emerald-50'}
                  />
                  <ActionBtn icon={<Trash2 className="w-4 h-4" />} label="Delete" onClick={() => onDelete(emp)} color="text-gray-500 hover:text-red-600 hover:bg-red-50" />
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
