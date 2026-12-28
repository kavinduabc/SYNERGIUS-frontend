import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

const PAGE_META: Record<string, { title: string; breadcrumb: string[] }> = {
  '/organization': { title: 'Organization Overview', breadcrumb: ['Organization', 'Overview'] },
  '/organization/companies': { title: 'Companies', breadcrumb: ['Organization', 'Companies'] },
  '/organization/branches': { title: 'Branches', breadcrumb: ['Organization', 'Branches'] },
  '/organization/departments': { title: 'Departments', breadcrumb: ['Organization', 'Departments'] },
  '/organization/employees': { title: 'Employees', breadcrumb: ['Organization', 'Employees'] },
};

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const meta = PAGE_META[location.pathname] ?? { title: 'Synergius', breadcrumb: [] };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar mobileOpen={sidebarOpen} onMobileClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          onMenuOpen={() => setSidebarOpen(true)}
          pageTitle={meta.title}
          breadcrumb={meta.breadcrumb}
        />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
