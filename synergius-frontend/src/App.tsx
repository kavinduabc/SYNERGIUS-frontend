import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { OrganizationDashboard } from './Pages/organization/OrganizationDashboard';
import { CompaniesPage } from './Pages/organization/CompaniesPage';
import { BranchesPage } from './Pages/organization/BranchesPage';
import { DepartmentsPage } from './Pages/organization/DepartmentsPage';
import { EmployeesPage } from './Pages/organization/EmployeesPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redirect root to organization dashboard */}
        <Route path="/" element={<Navigate to="/organization" replace />} />

        {/* App shell with sidebar */}
        <Route element={<AppLayout />}>
          <Route path="/organization" element={<OrganizationDashboard />} />
          <Route path="/organization/companies" element={<CompaniesPage />} />
          <Route path="/organization/branches" element={<BranchesPage />} />
          <Route path="/organization/departments" element={<DepartmentsPage />} />
          <Route path="/organization/employees" element={<EmployeesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
