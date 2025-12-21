import { useState, useEffect, useCallback } from 'react';
import { Heart, Shield, Eye, DollarSign, Plus, Search, Filter, Loader2 } from 'lucide-react';
import { TenantFilter } from '../components/TenantFilter';
import { toast } from 'sonner';

interface BenefitsPlan {
  id: string;
  planName: string;
  planType: string;
  description?: string;
  providerName?: string;
  cost: number;
  employerContribution: number;
  employeeContribution: number;
  coverageLevel?: string;
  deductible?: number;
  status: string;
  tenantId: string;
}

interface BenefitsEnrollment {
  id: string;
  employeeId: string;
  planId: string;
  enrollmentDate: string;
  status: string;
  coverageStartDate: string;
  coverageEndDate?: string;
  employeeContribution: number;
  employerContribution: number;
  plan?: BenefitsPlan;
}

interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  workEmail: string;
}

export function Benefits() {
  const [plans, setPlans] = useState<BenefitsPlan[]>([]);
  const [enrollments, setEnrollments] = useState<BenefitsEnrollment[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTenant, setSelectedTenant] = useState('5006b15c-4549-4858-b694-398064967fbc');
  const [searchQuery, setSearchQuery] = useState('');

  const BENEFITS_API_BASE_URL = 'http://localhost:8086/api/v1/benefits';
  const EMPLOYEE_API_BASE_URL = 'http://localhost:8095/api/v1/employees';

  const fetchEmployees = useCallback(async (tenantId: string) => {
    try {
      const response = await fetch(`${EMPLOYEE_API_BASE_URL}?size=100`, {
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-ID': tenantId,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setEmployees(data.content || []);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  }, []);

  const fetchBenefitsData = useCallback(async () => {
    try {
      setLoading(true);
      const tenantId = selectedTenant === 'all' ? '5006b15c-4549-4858-b694-398064967fbc' : selectedTenant;

      // Fetch benefit plans
      const plansResponse = await fetch(`${BENEFITS_API_BASE_URL}/plans`, {
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-ID': tenantId,
        },
      });

      if (plansResponse.ok) {
        const plansData = await plansResponse.json();
        setPlans(plansData.content || []);
      }

      // Fetch all enrollments
      const enrollmentsResponse = await fetch(`${BENEFITS_API_BASE_URL}/enrollments`, {
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-ID': tenantId,
        },
      });

      if (enrollmentsResponse.ok) {
        const enrollmentsData = await enrollmentsResponse.json();
        setEnrollments(enrollmentsData.content || []);
      }

      await fetchEmployees(tenantId);
    } catch (error) {
      console.error('Error fetching benefits data:', error);
      toast.error('Failed to load benefits data');
    } finally {
      setLoading(false);
    }
  }, [selectedTenant, fetchEmployees]);

  useEffect(() => {
    fetchBenefitsData();
  }, [fetchBenefitsData]);

  const getEmployeeName = (employeeId: string) => {
    const emp = employees.find(e => e.id === employeeId);
    return emp ? `${emp.firstName} ${emp.lastName}` : employeeId;
  };

  const getPlanName = (planId: string) => {
    const plan = plans.find(p => p.id === planId);
    return plan?.planName || planId;
  };

  const getIconForType = (type: string) => {
    switch (type?.toUpperCase()) {
      case 'HEALTH': return Heart;
      case 'DENTAL': return Shield;
      case 'VISION': return Eye;
      case 'LIFE': return Shield;
      case '401K': return DollarSign;
      default: return Heart;
    }
  };

  const getColorForType = (type: string) => {
    switch (type?.toUpperCase()) {
      case 'HEALTH': return 'blue';
      case 'DENTAL': return 'teal';
      case 'VISION': return 'purple';
      case 'LIFE': return 'green';
      case '401K': return 'yellow';
      default: return 'gray';
    }
  };

  const stats = [
    { label: 'Total Plans', value: plans.length, color: 'blue' },
    { label: 'Active Enrollments', value: enrollments.filter(e => e.status === 'ACTIVE').length, color: 'green' },
    { label: 'Total Enrolled', value: new Set(enrollments.map(e => e.employeeId)).size, color: 'purple' },
    { label: 'Total Cost', value: `$${enrollments.reduce((sum, e) => sum + (e.employeeContribution + e.employerContribution), 0).toLocaleString()}`, color: 'yellow' },
  ];

  const filteredPlans = plans.filter(plan => {
    const searchLower = searchQuery.toLowerCase();
    return (
      plan.planName?.toLowerCase().includes(searchLower) ||
      plan.planType?.toLowerCase().includes(searchLower) ||
      plan.providerName?.toLowerCase().includes(searchLower)
    );
  });

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-purple-500 animate-spin mx-auto mb-3" />
          <p className="text-gray-400">Loading benefits data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Benefits Administration
          </h1>
          <p className="text-gray-400 text-sm">
            Manage employee benefits, plans & enrollments
          </p>
        </div>
        <TenantFilter selectedTenant={selectedTenant} onTenantChange={setSelectedTenant} />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-4">
            <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Actions Bar */}
      <div className="flex items-center justify-between gap-4 mb-6">
        {/* Search */}
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search plans..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#252525] border border-[#3a3a3a] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-[#252525] border border-[#3a3a3a] text-white rounded-lg hover:bg-[#2a2a2a] transition">
            <Filter className="w-4 h-4" />
            Filter
          </button>
          <button 
            onClick={() => toast.info('Add plan feature coming soon')}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
          >
            <Plus className="w-4 h-4" />
            Add Plan
          </button>
        </div>
      </div>

      {/* Benefits Plans */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-4">Available Benefits Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPlans.map((plan) => {
            const Icon = getIconForType(plan.planType);
            const color = getColorForType(plan.planType);
            const planEnrollments = enrollments.filter(e => e.planId === plan.id && e.status === 'ACTIVE');

            return (
              <div key={plan.id} className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-5 hover:border-purple-500/30 transition">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-2.5 bg-${color}-500/10 rounded-lg`}>
                    <Icon className={`w-5 h-5 text-${color}-400`} />
                  </div>
                  <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full bg-green-500/10 text-green-400 border border-green-500/20`}>
                    {plan.status}
                  </span>
                </div>

                <h3 className="text-white font-semibold text-lg mb-2">{plan.planName}</h3>
                <p className="text-gray-400 text-sm mb-3">{plan.planType}</p>
                
                {plan.providerName && (
                  <p className="text-gray-500 text-xs mb-3">Provider: {plan.providerName}</p>
                )}

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center py-2 border-t border-[#3a3a3a]">
                    <span className="text-gray-400 text-sm">Employer Pays</span>
                    <span className="text-green-400 text-sm font-medium">${plan.employerContribution.toFixed(2)}/mo</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-t border-[#3a3a3a]">
                    <span className="text-gray-400 text-sm">Employee Pays</span>
                    <span className="text-white text-sm font-medium">${plan.employeeContribution.toFixed(2)}/mo</span>
                  </div>
                  {plan.deductible && plan.deductible > 0 && (
                    <div className="flex justify-between items-center py-2 border-t border-[#3a3a3a]">
                      <span className="text-gray-400 text-sm">Deductible</span>
                      <span className="text-gray-300 text-sm">${plan.deductible.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#3a3a3a]">
                  <p className="text-gray-500 text-xs">
                    {planEnrollments.length} {planEnrollments.length === 1 ? 'employee' : 'employees'} enrolled
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Enrollments */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Recent Enrollments</h2>
        <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#3a3a3a] bg-[#1e1e1e]">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Plan
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Enrollment Date
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Coverage Start
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Monthly Cost
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3a3a3a]">
                {enrollments.slice(0, 10).map((enrollment) => (
                  <tr key={enrollment.id} className="hover:bg-[#2a2a2a] transition-colors">
                    <td className="py-3 px-4 text-sm text-white font-medium">
                      {getEmployeeName(enrollment.employeeId)}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-300">
                      {getPlanName(enrollment.planId)}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-400">
                      {new Date(enrollment.enrollmentDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-400">
                      {new Date(enrollment.coverageStartDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-sm text-white">
                      ${(enrollment.employeeContribution + enrollment.employerContribution).toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        enrollment.status === 'ACTIVE'
                          ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                          : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                      }`}>
                        {enrollment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
