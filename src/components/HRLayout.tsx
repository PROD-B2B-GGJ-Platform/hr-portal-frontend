import { ReactNode, useState } from 'react';
import { 
  Users, Calendar, DollarSign, Heart, BarChart3, Settings, 
  Briefcase, Clock, FileText, Shield, ChevronRight, Home 
} from 'lucide-react';
import { Toaster } from 'sonner';

interface HRLayoutProps {
  children: ReactNode;
  currentModule: string;
  breadcrumbs: { label: string; href?: string }[];
  onNavigate?: (moduleId: string) => void;
}

export function HRLayout({ children, currentModule, breadcrumbs, onNavigate }: HRLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, href: '/dashboard' },
    { 
      id: 'employees', 
      label: 'Employee Management', 
      icon: Users, 
      href: '/employees',
      children: [
        { label: 'All Employees', href: '/employees' },
        { label: 'Departments', href: '/employees/departments' },
        { label: 'Positions', href: '/employees/positions' },
      ]
    },
    { 
      id: 'leave', 
      label: 'Leave Management', 
      icon: Calendar, 
      href: '/leave',
      children: [
        { label: 'Leave Requests', href: '/leave/requests' },
        { label: 'Leave Balances', href: '/leave/balances' },
        { label: 'Leave Policies', href: '/leave/policies' },
      ]
    },
    { 
      id: 'payroll', 
      label: 'Payroll', 
      icon: DollarSign, 
      href: '/payroll',
      children: [
        { label: 'Payroll Processing', href: '/payroll/processing' },
        { label: 'Salary Structure', href: '/payroll/salary' },
        { label: 'Payslips', href: '/payroll/payslips' },
      ]
    },
    { 
      id: 'benefits', 
      label: 'Benefits', 
      icon: Heart, 
      href: '/benefits',
      children: [
        { label: 'Benefits Enrollment', href: '/benefits/enrollment' },
        { label: 'Insurance Plans', href: '/benefits/insurance' },
        { label: 'Wellness Programs', href: '/benefits/wellness' },
      ]
    },
    { 
      id: 'attendance', 
      label: 'Time & Attendance', 
      icon: Clock, 
      href: '/attendance'
    },
    { 
      id: 'recruitment', 
      label: 'Recruitment', 
      icon: Briefcase, 
      href: '/recruitment'
    },
    { 
      id: 'performance', 
      label: 'Performance', 
      icon: BarChart3, 
      href: '/performance'
    },
    { 
      id: 'contracts', 
      label: 'Contracts', 
      icon: FileText, 
      href: '/contracts'
    },
    { 
      id: 'compliance', 
      label: 'Compliance', 
      icon: Shield, 
      href: '/compliance'
    },
    { 
      id: 'analytics', 
      label: 'Analytics', 
      icon: BarChart3, 
      href: '/analytics'
    },
    { 
      id: 'settings', 
      label: 'Settings', 
      icon: Settings, 
      href: '/settings'
    },
  ];

  return (
    <div className="flex bg-[#1a1a1a]" style={{ minHeight: 'calc(100vh - 3.5rem)' }}>
      {/* Left Sidebar */}
      <aside className={`${collapsed ? 'w-16' : 'w-64'} bg-[#151515] border-r border-[#2a2a2a] transition-all duration-300 h-[calc(100vh-3.5rem)] sticky top-0`}>
        <div className="h-full flex flex-col">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-[#2a2a2a]">
            {!collapsed && (
              <h2 className="text-white font-semibold text-sm uppercase tracking-wider">
                HR Portal
              </h2>
            )}
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 overflow-y-auto p-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentModule === item.id;
              
              return (
                <div key={item.id} className="mb-1">
                  <button
                    onClick={() => {
                      if (onNavigate) {
                        onNavigate(item.id);
                      }
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all
                      ${isActive 
                        ? 'bg-purple-600/20 text-purple-400 border-l-2 border-purple-500' 
                        : 'text-gray-400 hover:bg-[#2a2a2a] hover:text-white'
                      }`}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {!collapsed && (
                      <span className="text-sm font-medium">{item.label}</span>
                    )}
                  </button>
                  
                  {/* Submenu */}
                  {!collapsed && item.children && isActive && (
                    <div className="ml-8 mt-1 space-y-1">
                      {item.children.map((child, idx) => (
                        <button
                          key={idx}
                          onClick={() => alert(`${child.label} - Coming Soon!\n\nThis feature is under development.`)}
                          className="block w-full text-left px-3 py-1.5 text-xs text-gray-500 hover:text-purple-400 transition-colors"
                        >
                          {child.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Collapse Toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-4 border-t border-[#2a2a2a] text-gray-400 hover:text-white transition-colors"
          >
            <ChevronRight className={`w-5 h-5 transition-transform ${collapsed ? '' : 'rotate-180'}`} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Breadcrumbs */}
        <div className="bg-[#181818] border-b border-[#2a2a2a] px-6 py-3">
          <div className="flex items-center gap-2 text-sm">
            {breadcrumbs.map((crumb, index) => (
              <div key={index} className="flex items-center gap-2">
                {index > 0 && <ChevronRight className="w-4 h-4 text-gray-600" />}
                {crumb.href ? (
                  <button 
                    onClick={() => window.location.href = crumb.href!}
                    className="text-gray-400 hover:text-purple-400 transition-colors uppercase tracking-wider text-xs"
                  >
                    {crumb.label}
                  </button>
                ) : (
                  <span className="text-white uppercase tracking-wider text-xs font-semibold">
                    {crumb.label}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
      <Toaster position="bottom-right" richColors />
    </div>
  );
}

