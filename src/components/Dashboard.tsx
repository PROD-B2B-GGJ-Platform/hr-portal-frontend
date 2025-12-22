import { useState } from 'react';
import Keycloak from 'keycloak-js';
import { HRLayout } from './HRLayout';
import { EmployeeManagement } from '../pages/EmployeeManagement';
import { Appraisals } from '../pages/Appraisals';
import { Learning } from '../pages/Learning';
import { Qualifications } from '../pages/Qualifications';
import { ProjectTimeline } from '../pages/ProjectTimeline';
import { Succession } from '../pages/Succession';
import { Compliance } from '../pages/Compliance';
import { HRAnalytics } from '../pages/HRAnalytics';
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
      'employees': 'Employee Master Data',
      'appraisals': 'Appraisals & Reviews',
      'learning': 'Learning & Development',
      'qualifications': 'Qualifications & Skills',
      'projects': 'Project Timeline',
      'succession': 'Succession Planning',
      'compliance': 'Compliance & Audit',
      'analytics': 'HR Analytics',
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
      case 'appraisals':
        return <Appraisals />;
      case 'learning':
        return <Learning />;
      case 'qualifications':
        return <Qualifications />;
      case 'projects':
        return <ProjectTimeline />;
      case 'succession':
        return <Succession />;
      case 'compliance':
        return <Compliance />;
      case 'analytics':
        return <HRAnalytics />;
      case 'dashboard':
        return (
          <div className="p-6">
            <h1 className="text-2xl font-bold text-white mb-4">HR Strategic Dashboard</h1>
            <p className="text-gray-400">Welcome to HR Portal. This portal focuses on strategic HR functions: Performance Management, Learning & Development, Succession Planning, and Analytics.</p>
            <p className="text-gray-400 mt-2">Operational HR functions (Payroll, Benefits, Contracts, Leave) are managed in the Workforce Management Portal.</p>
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
