import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  ChevronRight,
  GitBranch,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  Users,
  X,
} from 'lucide-react';

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

interface NavGroup {
  label: string;
  icon: React.ReactNode;
  basePath: string;
  children: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: 'Organization',
    icon: <Building2 className="w-5 h-5" />,
    basePath: '/organization',
    children: [
      { label: 'Overview', to: '/organization', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Companies', to: '/organization/companies', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Branches', to: '/organization/branches', icon: <GitBranch className="w-4 h-4" /> },
      { label: 'Departments', to: '/organization/departments', icon: <LayoutGrid className="w-4 h-4" /> },
      { label: 'Employees', to: '/organization/employees', icon: <Users className="w-4 h-4" /> },
    ],
  },
];

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

function NavGroupItem({ group }: { group: NavGroup }) {
  const location = useLocation();
  const isGroupActive = location.pathname.startsWith(group.basePath);
  const [expanded, setExpanded] = useState(isGroupActive);

  return (
    <div>
      <button
        onClick={() => setExpanded((p) => !p)}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
          isGroupActive
            ? 'bg-violet-50 text-violet-700'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`}
      >
        <span className={isGroupActive ? 'text-violet-600' : 'text-gray-400'}>{group.icon}</span>
        <span className="flex-1 text-left">{group.label}</span>
        {expanded ? (
          <ChevronDown className="w-4 h-4 opacity-50" />
        ) : (
          <ChevronRight className="w-4 h-4 opacity-50" />
        )}
      </button>
      {expanded && (
        <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-gray-100 pl-3">
          {group.children.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === group.basePath}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-all ${
                  isActive
                    ? 'bg-violet-600 text-white font-semibold'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={onMobileClose}>
          <div className="absolute inset-0 bg-black/40" />
        </div>
      )}

      {/* Sidebar panel */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100 z-50 flex flex-col transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:static lg:z-auto`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <img src="/synergius-mark.png" alt="Synergius" className="w-9 h-9 object-contain" />
            <div>
              <p className="text-sm font-bold text-gray-900 leading-tight">Synergius</p>
              <p className="text-xs text-gray-400 leading-tight">Enterprise Platform</p>
            </div>
          </div>
          <button
            onClick={onMobileClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">
            Modules
          </p>
          {navGroups.map((group) => (
            <NavGroupItem key={group.basePath} group={group} />
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-gray-100">
          <div className="flex items-center gap-3 p-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-white text-xs font-bold">
              A
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">Admin User</p>
              <p className="text-xs text-gray-400 truncate">admin@synergius.com</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="lg:hidden p-2 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors"
    >
      <Menu className="w-5 h-5 text-gray-600" />
    </button>
  );
}
