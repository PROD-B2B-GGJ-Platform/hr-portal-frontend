import { useState } from 'react';
import { Calendar, Check, X, Clock, TrendingUp, Filter, Download, Plus, Search } from 'lucide-react';
import { Toaster, toast } from 'sonner';

interface LeaveRequest {
  id: string;
  employeeCode: string;
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reason: string;
  appliedDate: string;
}

export function LeaveManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Mock leave requests data
  const leaveRequests: LeaveRequest[] = [
    {
      id: 'LR-001',
      employeeCode: 'TC-004',
      employeeName: 'John Smith',
      leaveType: 'Annual Leave',
      startDate: '2025-01-15',
      endDate: '2025-01-19',
      days: 5,
      status: 'PENDING',
      reason: 'Family vacation',
      appliedDate: '2025-12-20'
    },
    {
      id: 'LR-002',
      employeeCode: 'TC-005',
      employeeName: 'Sarah Williams',
      leaveType: 'Sick Leave',
      startDate: '2025-12-22',
      endDate: '2025-12-24',
      days: 3,
      status: 'APPROVED',
      reason: 'Medical appointment',
      appliedDate: '2025-12-19'
    },
    {
      id: 'LR-003',
      employeeCode: 'TC-011',
      employeeName: 'Jennifer Taylor',
      leaveType: 'Annual Leave',
      startDate: '2025-02-10',
      endDate: '2025-02-14',
      days: 5,
      status: 'PENDING',
      reason: 'Personal trip',
      appliedDate: '2025-12-21'
    },
    {
      id: 'LR-004',
      employeeCode: 'TC-023',
      employeeName: 'Laura White',
      leaveType: 'Maternity Leave',
      startDate: '2025-12-01',
      endDate: '2026-03-01',
      days: 90,
      status: 'APPROVED',
      reason: 'Maternity leave',
      appliedDate: '2025-11-15'
    },
    {
      id: 'LR-005',
      employeeCode: 'TC-012',
      employeeName: 'David Thomas',
      leaveType: 'Annual Leave',
      startDate: '2025-12-27',
      endDate: '2025-12-31',
      days: 5,
      status: 'APPROVED',
      reason: 'Year-end holiday',
      appliedDate: '2025-12-10'
    },
    {
      id: 'LR-006',
      employeeCode: 'TC-006',
      employeeName: 'James Brown',
      leaveType: 'Sick Leave',
      startDate: '2025-12-23',
      endDate: '2025-12-23',
      days: 1,
      status: 'REJECTED',
      reason: 'Flu',
      appliedDate: '2025-12-22'
    },
  ];

  const stats = [
    { label: 'Pending Requests', value: leaveRequests.filter(r => r.status === 'PENDING').length, color: 'yellow', icon: Clock },
    { label: 'Approved This Month', value: leaveRequests.filter(r => r.status === 'APPROVED').length, color: 'green', icon: Check },
    { label: 'Rejected', value: leaveRequests.filter(r => r.status === 'REJECTED').length, color: 'red', icon: X },
    { label: 'Total Days Taken', value: leaveRequests.filter(r => r.status === 'APPROVED').reduce((sum, r) => sum + r.days, 0), color: 'blue', icon: TrendingUp },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'APPROVED': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'REJECTED': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const filteredRequests = leaveRequests.filter(req => {
    const matchesSearch = req.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          req.employeeCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || req.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleApprove = (id: string) => {
    toast.success(`Leave request ${id} approved successfully`);
  };

  const handleReject = (id: string) => {
    toast.error(`Leave request ${id} rejected`);
  };

  return (
    <div className="p-6 bg-[#1a1a1a] text-white min-h-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Leave Management</h1>
          <p className="text-gray-400 text-sm">Manage employee leave requests and balances</p>
        </div>
        <button
          onClick={() => toast.info('View Leave Calendar - Coming Soon!')}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          <Calendar className="w-4 h-4" />
          Leave Calendar
        </button>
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
            {filteredRequests.map((request) => (
              <tr key={request.id} className="hover:bg-[#2a2a2a] transition-colors">
                <td className="px-6 py-4 text-sm text-white font-medium">{request.id}</td>
                <td className="px-6 py-4">
                  <div>
                    <p className="text-sm text-white font-medium">{request.employeeName}</p>
                    <p className="text-xs text-gray-400">{request.employeeCode}</p>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-300">{request.leaveType}</td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-300">
                    <p>{new Date(request.startDate).toLocaleDateString()}</p>
                    <p className="text-xs text-gray-500">to {new Date(request.endDate).toLocaleDateString()}</p>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-white font-medium">{request.days}</td>
                <td className="px-6 py-4 text-sm text-gray-400">
                  {new Date(request.appliedDate).toLocaleDateString()}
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
            ))}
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

