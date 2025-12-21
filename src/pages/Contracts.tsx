import { useState, useEffect, useCallback } from 'react';
import { FileText, Search, Filter, Plus, Download, Loader2, Calendar } from 'lucide-react';
import { TenantFilter } from '../components/TenantFilter';
import { toast } from 'sonner';

interface Contract {
  id: string;
  employeeId: string;
  contractType: string;
  startDate: string;
  endDate?: string;
  jobTitle: string;
  salaryAmount: number;
  salaryCurrency: string;
  salaryFrequency: string;
  status: string;
  probationPeriodMonths?: number;
  noticePeriodDays?: number;
  workLocation?: string;
  createdAt: string;
}

interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  workEmail: string;
}

export function Contracts() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTenant, setSelectedTenant] = useState('5006b15c-4549-4858-b694-398064967fbc');
  const [searchQuery, setSearchQuery] = useState('');

  const CONTRACT_API_BASE_URL = 'http://localhost:8098/api/v1/contracts';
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

  const fetchContracts = useCallback(async () => {
    try {
      setLoading(true);
      const tenantId = selectedTenant === 'all' ? '5006b15c-4549-4858-b694-398064967fbc' : selectedTenant;

      // Fetch all contracts
      const response = await fetch(`${CONTRACT_API_BASE_URL}`, {
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-ID': tenantId,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setContracts(data.content || []);
      } else {
        toast.error('Failed to load contracts');
      }

      await fetchEmployees(tenantId);
    } catch (error) {
      console.error('Error fetching contracts:', error);
      toast.error('Failed to load contracts');
    } finally {
      setLoading(false);
    }
  }, [selectedTenant, fetchEmployees]);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  const getEmployeeName = (employeeId: string) => {
    const emp = employees.find(e => e.id === employeeId);
    return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
  };

  const getEmployeeCode = (employeeId: string) => {
    const emp = employees.find(e => e.id === employeeId);
    return emp?.employeeCode || employeeId;
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'ACTIVE': return 'green';
      case 'EXPIRED': return 'red';
      case 'PENDING': return 'yellow';
      case 'TERMINATED': return 'gray';
      default: return 'gray';
    }
  };

  const filteredContracts = contracts.filter(contract => {
    const searchLower = searchQuery.toLowerCase();
    const empName = getEmployeeName(contract.employeeId).toLowerCase();
    const empCode = getEmployeeCode(contract.employeeId).toLowerCase();
    return (
      empName.includes(searchLower) ||
      empCode.includes(searchLower) ||
      contract.jobTitle?.toLowerCase().includes(searchLower) ||
      contract.contractType?.toLowerCase().includes(searchLower)
    );
  });

  const stats = [
    { label: 'Total Contracts', value: contracts.length, color: 'blue' },
    { label: 'Active', value: contracts.filter(c => c.status === 'ACTIVE').length, color: 'green' },
    { label: 'Expiring Soon', value: contracts.filter(c => {
      if (!c.endDate) return false;
      const daysUntilExpiry = Math.ceil((new Date(c.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return daysUntilExpiry > 0 && daysUntilExpiry <= 90;
    }).length, color: 'yellow' },
    { label: 'Avg Salary', value: `$${(contracts.reduce((sum, c) => sum + c.salaryAmount, 0) / (contracts.length || 1)).toFixed(0)}`, color: 'purple' },
  ];

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-purple-500 animate-spin mx-auto mb-3" />
          <p className="text-gray-400">Loading contracts...</p>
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
            Contract Management
          </h1>
          <p className="text-gray-400 text-sm">
            Manage employment contracts, renewals & amendments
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
            placeholder="Search contracts..."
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
            onClick={() => toast.info('Export feature coming soon')}
            className="flex items-center gap-2 px-4 py-2 bg-[#252525] border border-[#3a3a3a] text-white rounded-lg hover:bg-[#2a2a2a] transition"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button 
            onClick={() => toast.info('Add contract feature coming soon')}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
          >
            <Plus className="w-4 h-4" />
            New Contract
          </button>
        </div>
      </div>

      {/* Contracts Table */}
      <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#3a3a3a] bg-[#1e1e1e]">
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Employee
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Job Title
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Contract Type
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Salary
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Start Date
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  End Date
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3a3a3a]">
              {filteredContracts.map((contract) => {
                const daysUntilExpiry = contract.endDate 
                  ? Math.ceil((new Date(contract.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                  : null;
                const isExpiringSoon = daysUntilExpiry !== null && daysUntilExpiry > 0 && daysUntilExpiry <= 90;

                return (
                  <tr key={contract.id} className="hover:bg-[#2a2a2a] transition-colors">
                    <td className="py-3 px-4">
                      <div>
                        <p className="text-sm text-white font-medium">{getEmployeeName(contract.employeeId)}</p>
                        <p className="text-xs text-gray-500">{getEmployeeCode(contract.employeeId)}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-300">
                      {contract.jobTitle}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-400">
                      {contract.contractType}
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="text-sm text-white font-medium">
                          {contract.salaryCurrency} {contract.salaryAmount.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">Per {contract.salaryFrequency?.toLowerCase() || 'month'}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-400">
                      {new Date(contract.startDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      {contract.endDate ? (
                        <div>
                          <p className="text-sm text-gray-400">{new Date(contract.endDate).toLocaleDateString()}</p>
                          {isExpiringSoon && (
                            <p className="text-xs text-yellow-400 flex items-center gap-1 mt-1">
                              <Calendar className="w-3 h-3" />
                              {daysUntilExpiry} days left
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">Indefinite</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${getStatusColor(contract.status)}-500/10 text-${getStatusColor(contract.status)}-400 border border-${getStatusColor(contract.status)}-500/20`}>
                        {contract.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {contracts.length === 0 && (
          <div className="p-8 text-center">
            <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No contracts found</p>
          </div>
        )}
      </div>

      {/* Contract Type Distribution */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-4">
          <h3 className="text-white font-semibold mb-3">Contract Types</h3>
          <div className="space-y-2">
            {['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP'].map(type => {
              const count = contracts.filter(c => c.contractType === type).length;
              const percentage = contracts.length > 0 ? (count / contracts.length * 100).toFixed(0) : 0;
              return (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">{type.replace('_', ' ')}</span>
                  <span className="text-sm text-white font-medium">{count} ({percentage}%)</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-4">
          <h3 className="text-white font-semibold mb-3">Probation Period</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">In Probation</span>
              <span className="text-sm text-white font-medium">
                {contracts.filter(c => {
                  if (!c.probationPeriodMonths) return false;
                  const probationEnd = new Date(c.startDate);
                  probationEnd.setMonth(probationEnd.getMonth() + c.probationPeriodMonths);
                  return probationEnd > new Date();
                }).length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Completed</span>
              <span className="text-sm text-white font-medium">
                {contracts.filter(c => {
                  if (!c.probationPeriodMonths) return false;
                  const probationEnd = new Date(c.startDate);
                  probationEnd.setMonth(probationEnd.getMonth() + c.probationPeriodMonths);
                  return probationEnd <= new Date();
                }).length}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-4">
          <h3 className="text-white font-semibold mb-3">Expiration Alerts</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Within 30 days</span>
              <span className="text-sm text-red-400 font-medium">
                {contracts.filter(c => {
                  if (!c.endDate) return false;
                  const days = Math.ceil((new Date(c.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  return days > 0 && days <= 30;
                }).length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Within 90 days</span>
              <span className="text-sm text-yellow-400 font-medium">
                {contracts.filter(c => {
                  if (!c.endDate) return false;
                  const days = Math.ceil((new Date(c.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  return days > 30 && days <= 90;
                }).length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
