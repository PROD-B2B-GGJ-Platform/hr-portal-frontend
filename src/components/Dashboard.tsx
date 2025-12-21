import { useState } from 'react';
import Keycloak from 'keycloak-js';
import { HRLayout } from './HRLayout';
import { EmployeeManagement } from '../pages/EmployeeManagement';
import { LeaveManagement } from '../pages/LeaveManagementAPI';
import { Payroll } from '../pages/Payroll';
import { Benefits } from '../pages/Benefits';
import { Contracts } from '../pages/Contracts';
import { toast } from 'sonner';

interface DashboardProps {
  keycloak: Keycloak | null;
  user: any;
  onLogout: () => void;
}

export default function Dashboard({ keycloak, user, onLogout }: DashboardProps) {
  const [currentModule, setCurrentModule] = useState('employees');

  const handleNavigate = (moduleId: string) => {
    setCurrentModule(moduleId);
  };

  const getBreadcrumbs = () => {
    const baseBreadcrumb = { label: 'Dashboard', href: 'http://localhost:3005/dashboard/home' };
    const hrBreadcrumb = { label: 'HR Management' };

    const moduleMap: { [key: string]: string } = {
      'dashboard': 'HR Dashboard',
      'employees': 'Employee Management',
      'leave': 'Leave Management',
      'payroll': 'Payroll',
      'benefits': 'Benefits Administration',
      'attendance': 'Time & Attendance',
      'recruitment': 'Recruitment',
      'performance': 'Performance',
      'contracts': 'Contracts',
      'compliance': 'Compliance',
      'analytics': 'Analytics',
      'settings': 'Settings',
    };

    return [
      baseBreadcrumb,
      hrBreadcrumb,
      { label: moduleMap[currentModule] || 'Unknown' }
    ];
  };

  const renderContent = () => {
    switch (currentModule) {
      case 'employees':
        return <EmployeeManagement />;
      case 'leave':
        return <LeaveManagement />;
      case 'payroll':
        return <Payroll />;
      case 'benefits':
        return <Benefits />;
      case 'contracts':
        return <Contracts />;
      case 'dashboard':
        return (
          <div className="p-6">
            <h1 className="text-2xl font-bold text-white mb-4">HR Dashboard</h1>
            <p className="text-gray-400">Welcome to HR Portal. Select a module from the left sidebar.</p>
          </div>
        );
      default:
        toast.info(`${currentModule} module - Coming Soon!`);
        return (
          <div className="p-6">
            <h1 className="text-2xl font-bold text-white mb-4 capitalize">{currentModule.replace('-', ' ')} Module</h1>
            <p className="text-gray-400">This feature is under development.</p>
          </div>
        );
    }
  };

  return (
    <HRLayout
      currentModule={currentModule}
      breadcrumbs={getBreadcrumbs()}
      onNavigate={handleNavigate}
    >
      {renderContent()}
    </HRLayout>
  );
}
