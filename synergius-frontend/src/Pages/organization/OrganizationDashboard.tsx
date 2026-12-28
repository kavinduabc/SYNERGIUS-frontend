import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, Calendar, GitBranch, LayoutGrid, Users } from 'lucide-react';
import type { OrganizationStats } from '../../types/organization';
import { organizationService } from '../../services/organizationService';
import { OrganizationStatsGrid } from '../../components/organization/OrganizationStats';
import { StatusBadge } from '../../components/organization/StatusBadge';
import { PageLoader } from '../../components/ui/LoadingSpinner';

interface QuickLinkProps {
  label: string;
  description: string;
  to: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
}

function QuickLink({ label, description, to, icon, color, bg }: QuickLinkProps) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(to)}
      className="bg-white rounded-2xl border border-gray-100 p-5 text-left hover:shadow-md hover:border-violet-200 transition-all group"
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${bg}`}>
        <div className={color}>{icon}</div>
      </div>
      <p className="font-semibold text-gray-900 text-sm">{label}</p>
      <p className="text-xs text-gray-400 mt-0.5">{description}</p>
      <div className="flex items-center gap-1 mt-3 text-xs font-medium text-violet-600 opacity-0 group-hover:opacity-100 transition-opacity">
        Open <ArrowRight className="w-3.5 h-3.5" />
      </div>
    </button>
  );
}

export function OrganizationDashboard() {
  const [stats, setStats] = useState<OrganizationStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    organizationService.getStats().then((s) => {
      setStats(s);
      setLoading(false);
    });
  }, []);

  if (loading) return <PageLoader />;
  if (!stats) return null;

  return (
    <div className="space-y-8">
      {/* Stats */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">Organization at a Glance</h2>
          <span className="text-xs text-gray-400">Live data</span>
        </div>
        <OrganizationStatsGrid stats={stats} />
      </section>

      {/* Quick navigation */}
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Navigation</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <QuickLink
            label="Companies"
            description={`${stats.totalCompanies} registered`}
            to="/organization/companies"
            icon={<Building2 className="w-5 h-5" />}
            color="text-violet-600"
            bg="bg-violet-50"
          />
          <QuickLink
            label="Branches"
            description={`${stats.totalBranches} locations`}
            to="/organization/branches"
            icon={<GitBranch className="w-5 h-5" />}
            color="text-blue-600"
            bg="bg-blue-50"
          />
          <QuickLink
            label="Departments"
            description={`${stats.totalDepartments} teams`}
            to="/organization/departments"
            icon={<LayoutGrid className="w-5 h-5" />}
            color="text-amber-600"
            bg="bg-amber-50"
          />
          <QuickLink
            label="Employees"
            description={`${stats.totalEmployees} people`}
            to="/organization/employees"
            icon={<Users className="w-5 h-5" />}
            color="text-emerald-600"
            bg="bg-emerald-50"
          />
        </div>
      </section>

      {/* Recently created companies */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">Recently Added Companies</h2>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50">
          {stats.recentCompanies.map((c) => (
            <div key={c.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/60 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center text-violet-700 font-bold flex-shrink-0">
                {c.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate">{c.name}</p>
                <p className="text-xs text-gray-400 truncate">{c.email}</p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <StatusBadge status={c.status} size="sm" />
                <div className="hidden sm:flex items-center gap-1 text-xs text-gray-400">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(c.createdDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
