import { Building2, GitBranch, LayoutGrid, Users } from 'lucide-react';
import type { OrganizationStats } from '../../types/organization';

interface StatsCardProps {
  title: string;
  total: number;
  active: number;
  inactive: number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

function StatsCard({ title, total, active, inactive, icon, color, bgColor }: StatsCardProps) {
  const activePercent = total > 0 ? Math.round((active / total) * 100) : 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{total.toLocaleString()}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bgColor}`}>
          <div className={color}>{icon}</div>
        </div>
      </div>
      <div className="flex items-center gap-4 mb-3">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-xs text-gray-500">{active} Active</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-gray-300" />
          <span className="text-xs text-gray-500">{inactive} Inactive</span>
        </div>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-1.5">
        <div
          className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
          style={{ width: `${activePercent}%` }}
        />
      </div>
      <p className="text-xs text-gray-400 mt-1">{activePercent}% active</p>
    </div>
  );
}

interface OrganizationStatsProps {
  stats: OrganizationStats;
}

export function OrganizationStatsGrid({ stats }: OrganizationStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <StatsCard
        title="Total Companies"
        total={stats.totalCompanies}
        active={stats.activeCompanies}
        inactive={stats.inactiveCompanies}
        icon={<Building2 className="w-6 h-6" />}
        color="text-violet-600"
        bgColor="bg-violet-50"
      />
      <StatsCard
        title="Total Branches"
        total={stats.totalBranches}
        active={stats.activeBranches}
        inactive={stats.inactiveBranches}
        icon={<GitBranch className="w-6 h-6" />}
        color="text-blue-600"
        bgColor="bg-blue-50"
      />
      <StatsCard
        title="Total Departments"
        total={stats.totalDepartments}
        active={stats.activeDepartments}
        inactive={stats.inactiveDepartments}
        icon={<LayoutGrid className="w-6 h-6" />}
        color="text-amber-600"
        bgColor="bg-amber-50"
      />
      <StatsCard
        title="Total Employees"
        total={stats.totalEmployees}
        active={stats.activeEmployees}
        inactive={stats.inactiveEmployees}
        icon={<Users className="w-6 h-6" />}
        color="text-emerald-600"
        bgColor="bg-emerald-50"
      />
    </div>
  );
}
