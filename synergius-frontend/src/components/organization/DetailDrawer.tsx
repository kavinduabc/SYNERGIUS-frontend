import { X } from 'lucide-react';
import type { Company, Branch, Department, Employee } from '../../types/organization';
import { StatusBadge } from './StatusBadge';

type DetailItem = Company | Branch | Department | Employee;

function isCompany(item: DetailItem): item is Company {
  return 'name' in item && 'legalName' in item;
}
function isBranch(item: DetailItem): item is Branch {
  return 'branchId' in item && 'branchCode' in item;
}
function isDepartment(item: DetailItem): item is Department {
  return 'departmentId' in item;
}
function isEmployee(item: DetailItem): item is Employee {
  return 'employeeId' in item;
}

interface DetailDrawerProps {
  open: boolean;
  item: DetailItem | null;
  onClose: () => void;
}

export function DetailDrawer({ open, item, onClose }: DetailDrawerProps) {
  if (!open || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl overflow-y-auto flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEmployee(item) ? `${item.firstName} ${item.lastName}` :
             isCompany(item) ? item.name :
             isBranch(item) ? item.branchName :
             isDepartment(item) ? item.departmentName : 'Details'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="flex-1 p-6">
          {isCompany(item) && <CompanyDetail company={item} />}
          {isBranch(item) && <BranchDetail branch={item} />}
          {isDepartment(item) && <DepartmentDetail dept={item} />}
          {isEmployee(item) && <EmployeeDetail emp={item} />}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-3 border-b border-gray-50 last:border-0">
      <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</span>
      <span className="text-sm text-gray-800">{value ?? <span className="text-gray-400 italic">—</span>}</span>
    </div>
  );
}

function CompanyDetail({ company }: { company: Company }) {
  return (
    <div>
      <div className="bg-violet-50 rounded-xl p-4 mb-6 flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-lg">
          {company.name[0]}
        </div>
        <div>
          <p className="font-semibold text-gray-900">{company.name}</p>
        </div>
      </div>
      <Row label="Legal Name" value={company.legalName} />
      <Row label="Registration Number" value={<span className="font-mono">{company.registrationNo}</span>} />
      <Row label="Currency" value={company.baseCurrency} />
      <Row label="Time Zone" value={company.timeZone} />
    </div>
  );
}

function BranchDetail({ branch }: { branch: Branch }) {
  return (
    <div>
      <div className="bg-blue-50 rounded-xl p-4 mb-6 flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
          {branch.branchCode}
        </div>
        <div>
          <p className="font-semibold text-gray-900">{branch.branchName}</p>
          <p className="text-xs text-gray-500">{branch.branchId}</p>
        </div>
        <div className="ml-auto"><StatusBadge status={branch.status} /></div>
      </div>
      <Row label="Branch Code" value={<span className="font-mono">{branch.branchCode}</span>} />
      <Row label="Company" value={branch.companyName} />
      <Row label="Email" value={branch.email} />
      <Row label="Contact" value={branch.contactNumber} />
      <Row label="Address" value={branch.address} />
    </div>
  );
}

function DepartmentDetail({ dept }: { dept: Department }) {
  return (
    <div>
      <div className="bg-amber-50 rounded-xl p-4 mb-6 flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-sm">
          {dept.departmentCode}
        </div>
        <div>
          <p className="font-semibold text-gray-900">{dept.departmentName}</p>
          <p className="text-xs text-gray-500">{dept.departmentId}</p>
        </div>
        <div className="ml-auto"><StatusBadge status={dept.status} /></div>
      </div>
      <Row label="Department Code" value={<span className="font-mono">{dept.departmentCode}</span>} />
      <Row label="Company" value={dept.companyName} />
      <Row label="Branch" value={dept.branchName} />
      <Row label="Manager" value={dept.departmentManagerName} />
      <Row label="Description" value={dept.description || '—'} />
    </div>
  );
}

function EmployeeDetail({ emp }: { emp: Employee }) {
  return (
    <div>
      <div className="bg-emerald-50 rounded-xl p-4 mb-6 flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
          {emp.firstName[0]}{emp.lastName[0]}
        </div>
        <div>
          <p className="font-semibold text-gray-900">{emp.firstName} {emp.lastName}</p>
          <p className="text-xs text-gray-500">{emp.employeeId} · {emp.jobTitle}</p>
        </div>
        <div className="ml-auto"><StatusBadge status={emp.employmentStatus} /></div>
      </div>
      <Row label="Email" value={emp.email} />
      <Row label="Phone" value={emp.phoneNumber} />
      <Row label="Company" value={emp.companyName} />
      <Row label="Branch" value={emp.branchName} />
      <Row label="Department" value={emp.departmentName} />
      <Row label="Job Title" value={emp.jobTitle} />
      <Row label="Reporting Manager" value={emp.reportingManagerName} />
      <Row label="Joining Date" value={new Date(emp.joiningDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} />
    </div>
  );
}
