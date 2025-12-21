import { useState, useEffect, useCallback } from 'react';
import { Calendar, Check, X, Clock, TrendingUp, Filter, Download, Plus, Search } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { TenantFilter } from '../components/TenantFilter';

interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName?: string;
  employeeCode?: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'IN_REVIEW';
  reason: string;
  createdAt: string;
  approvedAt?: string;
  rejectionReason?: string;
}

interface LeaveBalance {
  leaveType: string;
  totalAllocated: number;
  used: number;
  pending: number;
  available: number;
}

export function LeaveManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTenant, setSelectedTenant] = useState(sessionStorage.getItem('tenantRealm') || '5006b15c-4549-4858-b694-398064967fbc');

  const tenantId = selectedTenant === 'all' ? '5006b15c-4549-4858-b694-398064967fbc' : selectedTenant;
  const token = sessionStorage.getItem('access_token');

  const fetchLeaveRequests = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch from Leave Management Service
      const response = await fetch('http://localhost:8097/api/v1/leave-requests', {
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-ID': tenantId,
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Fetch employee data to enrich leave requests
      const employeesResponse = await fetch('http://localhost:8095/api/v1/employees?size=100', {
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-ID': tenantId,
        },
      });

      let employees: any[] = [];
      if (employeesResponse.ok) {
        const empData = await employeesResponse.json();
        employees = empData.content || [];
      }

      // Enrich leave requests with employee details
      const enrichedRequests = (data.content || data).map((req: any) => {
        const employee = employees.find(e => e.id === req.employeeId);
        return {
          ...req,
          employeeName: employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown',
          employeeCode: employee?.employeeCode || 'N/A',
        };
      });

      setLeaveRequests(enrichedRequests);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      toast.error('Failed to load leave requests. Using mock data.');
      
      // Fallback to mock data
      setLeaveRequests([
        {
          id: 'LR-001',
          employeeId: '',
          employeeCode: 'TC-004',
          employeeName: 'John Smith',
          leaveType: 'ANNUAL_LEAVE',
          startDate: '2026-01-15',
          endDate: '2026-01-19',
          totalDays: 5,
          status: 'PENDING',
          reason: 'Family vacation',
          createdAt: '2025-12-20T10:00:00'
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, [tenantId, token]);

  useEffect(() => {
    fetchLeaveRequests();
  }, [fetchLeaveRequests]);

  const handleApprove = async (id: string) => {
    try {
      const userId = sessionStorage.getItem('userId') || 'temp-approver-id';
      
      const response = await fetch(`http://localhost:8097/api/v1/leave-requests/${id}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-ID': tenantId,
          'X-User-ID': userId,
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      });

      if (response.ok) {
        toast.success(`Leave request ${id} approved successfully`);
        fetchLeaveRequests();
      } else {
        throw new Error('Approval failed');
      }
    } catch (error) {
      console.error('Error approving leave:', error);
      toast.error('Failed to approve leave request');
    }
  };

  const handleReject = async (id: string) => {
    try {
      const userId = sessionStorage.getItem('userId') || 'temp-approver-id';
      const reason = prompt('Enter rejection reason:');
      
      if (!reason) return;

      const response = await fetch(`http://localhost:8097/api/v1/leave-requests/${id}/reject?reason=${encodeURIComponent(reason)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-ID': tenantId,
          'X-User-ID': userId,
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      });

      if (response.ok) {
        toast.error(`Leave request ${id} rejected`);
        fetchLeaveRequests();
      } else {
        throw new Error('Rejection failed');
      }
    } catch (error) {
      console.error('Error rejecting leave:', error);
      toast.error('Failed to reject leave request');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'APPROVED': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'REJECTED': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const stats = [
    { label: 'Pending Requests', value: leaveRequests.filter(r => r.status === 'PENDING').length, color: 'yellow', icon: Clock },
    { label: 'Approved This Month', value: leaveRequests.filter(r => r.status === 'APPROVED').length, color: 'green', icon: Check },
    { label: 'Rejected', value: leaveRequests.filter(r => r.status === 'REJECTED').length, color: 'red', icon: X },
    { label: 'Total Days Requested', value: leaveRequests.reduce((sum, r) => sum + r.totalDays, 0), color: 'blue', icon: TrendingUp },
  ];

  const filteredRequests = leaveRequests.filter(req => {
    const matchesSearch = searchQuery === '' ||
      req.employeeName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.employeeCode?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || req.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="p-6 bg-[#1a1a1a] text-white min-h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading leave data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-[#1a1a1a] text-white min-h-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Leave Management</h1>
          <p className="text-gray-400 text-sm">Manage employee leave requests and balances</p>
        </div>
        <div className="flex items-center gap-3">
          <TenantFilter selectedTenant={selectedTenant} onTenantChange={setSelectedTenant} />
          <button
            onClick={() => toast.info('View Leave Calendar - Coming Soon!')}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
          >
            <Calendar className="w-4 h-4" />
            Leave Calendar
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-lg bg-${stat.color}-500/10 flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 text-${stat.color}-400`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters and Actions */}
      <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between gap-4">
          {/* Search */}
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search by employee name or code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#1a1a1a] border border-[#3a3a3a] rounded-lg pl-10 pr-4 py-2 text-white text-sm
                placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-purple-500"
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          {/* Action Buttons */}
          <button 
            onClick={() => toast.info('Export - Coming Soon!')}
            className="flex items-center gap-2 px-4 py-2 bg-[#2a2a2a] border border-[#3a3a3a] text-gray-300 rounded-lg hover:bg-[#333] transition-colors text-sm"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Leave Requests Table */}
      <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#3a3a3a]">
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Request ID
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Employee
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Leave Type
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Period
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Days
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Applied Date
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#3a3a3a]">
            {filteredRequests.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-400">
                  No leave requests found.
                </td>
              </tr>
            ) : (
              filteredRequests.map((request) => (
                <tr key={request.id} className="hover:bg-[#2a2a2a] transition-colors">
                  <td className="px-6 py-4 text-sm text-white font-medium">{request.id}</td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm text-white font-medium">{request.employeeName}</p>
                      <p className="text-xs text-gray-400">{request.employeeCode}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">{request.leaveType.replace('_', ' ')}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-300">
                      <p>{new Date(request.startDate).toLocaleDateString()}</p>
                      <p className="text-xs text-gray-500">to {new Date(request.endDate).toLocaleDateString()}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-white font-medium">{request.totalDays}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {new Date(request.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {request.status === 'PENDING' ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleApprove(request.id)}
                          className="p-1.5 text-green-400 hover:bg-green-500/10 rounded transition-colors"
                          title="Approve"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleReject(request.id)}
                          className="p-1.5 text-red-400 hover:bg-red-500/10 rounded transition-colors"
                          title="Reject"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-500">No action</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="border-t border-[#3a3a3a] px-6 py-4">
          <p className="text-sm text-gray-400">
            Showing <span className="text-white font-medium">{filteredRequests.length}</span> of{' '}
            <span className="text-white font-medium">{leaveRequests.length}</span> leave requests
          </p>
        </div>
      </div>

      <Toaster position="bottom-right" richColors />
    </div>
  );
}

