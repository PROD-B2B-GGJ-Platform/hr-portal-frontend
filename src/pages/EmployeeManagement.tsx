import { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Download, Plus, MoreHorizontal, Edit, Trash2, Eye, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { TenantFilter } from '../components/TenantFilter';
import { toast } from 'sonner';

interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  workEmail: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  hireDate: string;
  status: string;
  tenantId: string;
  departmentId?: string;
  jobTitle?: string;
  managerId?: string;
  employmentType?: string;
}

interface Organization {
  id: string;
  name: string;
}

export function EmployeeManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTenant, setSelectedTenant] = useState('5006b15c-4549-4858-b694-398064967fbc'); // Default to TechCorp
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showDetailPanel, setShowDetailPanel] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const EMPLOYEE_API_BASE_URL = 'http://localhost:8095/api/v1/employees';
  const ORG_API_BASE_URL = 'http://localhost:8002/api/v1/organizations';

  const fetchOrganizations = useCallback(async () => {
    try {
      const response = await fetch(ORG_API_BASE_URL);
      if (response.ok) {
        const data = await response.json();
        setOrganizations(data);
      }
    } catch (error) {
      console.error('Error fetching organizations:', error);
    }
  }, []);

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const tenantId = selectedTenant === 'all' ? '5006b15c-4549-4858-b694-398064967fbc' : selectedTenant;
      
      const response = await fetch(`${EMPLOYEE_API_BASE_URL}?page=${currentPage}&size=${pageSize}`, {
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-ID': tenantId,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setEmployees(data.content || []);
        setTotalPages(data.totalPages || 0);
        setTotalElements(data.totalElements || 0);
      } else {
        console.error('Failed to fetch employees:', response.status);
        toast.error('Failed to load employees');
        setEmployees([]);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      toast.error('Failed to load employees');
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, selectedTenant]);

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const getTenantName = (tenantId: string) => {
    const org = organizations.find(o => o.id === tenantId);
    return org?.name || tenantId;
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'ACTIVE': return 'green';
      case 'ON_LEAVE': return 'yellow';
      case 'TERMINATED': return 'red';
      case 'PENDING': return 'blue';
      default: return 'gray';
    }
  };

  const filteredEmployees = employees.filter(emp => {
    const searchLower = searchQuery.toLowerCase();
    return (
      emp.firstName?.toLowerCase().includes(searchLower) ||
      emp.lastName?.toLowerCase().includes(searchLower) ||
      emp.workEmail?.toLowerCase().includes(searchLower) ||
      emp.employeeCode?.toLowerCase().includes(searchLower) ||
      emp.jobTitle?.toLowerCase().includes(searchLower)
    );
  });

  const stats = [
    { label: 'Total Employees', value: totalElements, color: 'teal' },
    { label: 'Active', value: employees.filter(e => e.status === 'ACTIVE').length, color: 'blue' },
    { label: 'On Leave', value: employees.filter(e => e.status === 'ON_LEAVE').length, color: 'yellow' },
    { label: 'This Page', value: employees.length, color: 'purple' },
  ];

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-purple-500 animate-spin mx-auto mb-3" />
          <p className="text-gray-400">Loading employees...</p>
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
            Employee Management
          </h1>
          <p className="text-gray-400 text-sm">
            Manage employee records, profiles & organizational structure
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
            placeholder="Search employees..."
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
          <button className="flex items-center gap-2 px-4 py-2 bg-[#252525] border border-[#3a3a3a] text-white rounded-lg hover:bg-[#2a2a2a] transition">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button 
            onClick={() => toast.info('Add employee feature coming soon')}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
          >
            <Plus className="w-4 h-4" />
            Add Employee
          </button>
        </div>
      </div>

      {/* Employees Table */}
      <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#3a3a3a] bg-[#1e1e1e]">
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Employee ID
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Name
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Email
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Job Title
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Organization
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Hire Date
                </th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3a3a3a]">
              {filteredEmployees.map((employee) => (
                <tr 
                  key={employee.id} 
                  className="hover:bg-[#2a2a2a] transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedEmployee(employee);
                    setShowDetailPanel(true);
                  }}
                >
                  <td className="py-3 px-4 text-sm text-white font-medium">
                    {employee.employeeCode}
                  </td>
                  <td className="py-3 px-4 text-sm text-white">
                    {employee.firstName} {employee.lastName}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-400">
                    {employee.workEmail}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-300">
                    {employee.jobTitle || 'N/A'}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-300">
                    {getTenantName(employee.tenantId)}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${getStatusColor(employee.status)}-500/10 text-${getStatusColor(employee.status)}-400 border border-${getStatusColor(employee.status)}-500/20`}>
                      {employee.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-400">
                    {new Date(employee.hireDate).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEmployee(employee);
                          setShowDetailPanel(true);
                        }}
                        className="p-1.5 hover:bg-[#3a3a3a] rounded-lg transition"
                      >
                        <Eye className="w-4 h-4 text-gray-400" />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toast.info('Edit feature coming soon');
                        }}
                        className="p-1.5 hover:bg-[#3a3a3a] rounded-lg transition"
                      >
                        <Edit className="w-4 h-4 text-gray-400" />
                      </button>
                      <button className="p-1.5 hover:bg-[#3a3a3a] rounded-lg transition">
                        <MoreHorizontal className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="border-t border-[#3a3a3a] px-4 py-3 flex items-center justify-between bg-[#1e1e1e]">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span>Show</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(0);
              }}
              className="px-2 py-1 bg-[#2a2a2a] border border-[#3a3a3a] rounded text-white text-sm"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <span>
              Showing {currentPage * pageSize + 1} to {Math.min((currentPage + 1) * pageSize, totalElements)} of {totalElements} employees
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0}
              className="p-2 rounded-lg border border-[#3a3a3a] hover:bg-[#2a2a2a] disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft className="w-4 h-4 text-gray-400" />
            </button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i;
                } else if (currentPage < 3) {
                  pageNum = i;
                } else if (currentPage >= totalPages - 3) {
                  pageNum = totalPages - 5 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1 rounded-lg text-sm transition ${
                      currentPage === pageNum
                        ? 'bg-purple-600 text-white'
                        : 'text-gray-400 hover:bg-[#2a2a2a]'
                    }`}
                  >
                    {pageNum + 1}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={currentPage >= totalPages - 1}
              className="p-2 rounded-lg border border-[#3a3a3a] hover:bg-[#2a2a2a] disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Detail Panel (Slide-out) */}
      {showDetailPanel && selectedEmployee && (
        <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowDetailPanel(false)}>
          <div 
            className="absolute right-0 top-0 h-full w-96 bg-[#1e1e1e] border-l border-[#3a3a3a] shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Employee Details</h2>
                <button 
                  onClick={() => setShowDetailPanel(false)}
                  className="text-gray-400 hover:text-white"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Employee ID</label>
                  <p className="text-white font-medium mt-1">{selectedEmployee.employeeCode}</p>
                </div>

                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Name</label>
                  <p className="text-white font-medium mt-1">{selectedEmployee.firstName} {selectedEmployee.lastName}</p>
                </div>

                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Email</label>
                  <p className="text-white mt-1">{selectedEmployee.workEmail}</p>
                </div>

                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Phone</label>
                  <p className="text-white mt-1">{selectedEmployee.phoneNumber || 'N/A'}</p>
                </div>

                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Job Title</label>
                  <p className="text-white mt-1">{selectedEmployee.jobTitle || 'N/A'}</p>
                </div>

                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Employment Type</label>
                  <p className="text-white mt-1">{selectedEmployee.employmentType || 'N/A'}</p>
                </div>

                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Organization</label>
                  <p className="text-white mt-1">{getTenantName(selectedEmployee.tenantId)}</p>
                </div>

                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Status</label>
                  <p className="text-white mt-1">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${getStatusColor(selectedEmployee.status)}-500/10 text-${getStatusColor(selectedEmployee.status)}-400 border border-${getStatusColor(selectedEmployee.status)}-500/20`}>
                      {selectedEmployee.status}
                    </span>
                  </p>
                </div>

                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Hire Date</label>
                  <p className="text-white mt-1">{new Date(selectedEmployee.hireDate).toLocaleDateString()}</p>
                </div>

                {selectedEmployee.dateOfBirth && (
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider">Date of Birth</label>
                    <p className="text-white mt-1">{new Date(selectedEmployee.dateOfBirth).toLocaleDateString()}</p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex gap-2">
                <button 
                  onClick={() => toast.info('Edit feature coming soon')}
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                >
                  Edit Employee
                </button>
                <button 
                  onClick={() => setShowDetailPanel(false)}
                  className="px-4 py-2 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#3a3a3a] transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
