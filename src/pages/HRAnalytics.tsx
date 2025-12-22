import React, { useState, useEffect, useCallback } from 'react';
import { TrendingUp, Users, DollarSign, Award, Calendar } from 'lucide-react';
import { TenantFilter } from '../components/TenantFilter';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  status: string;
  jobTitle: string;
  hireDate: string;
  department: string;
}

export function HRAnalytics() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedTenant, setSelectedTenant] = useState('5006b15c-4549-4858-b694-398064967fbc');
  const [loading, setLoading] = useState(true);
  
  const token = sessionStorage.getItem('access_token');

  const fetchData = useCallback(async (tenantId: string) => {
    setLoading(true);
    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        'X-Tenant-ID': tenantId,
      };

      const response = await fetch('http://localhost:8095/api/v1/employees?size=1000', { headers });
      if (response.ok) {
        const data = await response.json();
        setEmployees(data.content || data);
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData(selectedTenant);
  }, [selectedTenant, fetchData]);

  // Calculate metrics
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(e => e.status === 'ACTIVE').length;
  
  const calculateAvgTenure = () => {
    if (employees.length === 0) return 0;
    const tenures = employees.map(e => {
      const hireDate = new Date(e.hireDate);
      const now = new Date();
      return (now.getTime() - hireDate.getTime()) / (1000 * 60 * 60 * 24 * 365);
    });
    return (tenures.reduce((a, b) => a + b, 0) / tenures.length).toFixed(1);
  };

  const avgTenure = calculateAvgTenure();

  // Department distribution
  const deptDistribution = employees.reduce((acc, e) => {
    const dept = e.department || 'Unassigned';
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Hiring trends (last 12 months)
  const hiringTrend = employees.filter(e => {
    const hireDate = new Date(e.hireDate);
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
    return hireDate >= twelveMonthsAgo;
  }).length;

  // Job title distribution
  const titleDistribution = employees.reduce((acc, e) => {
    const title = e.jobTitle || 'Unknown';
    acc[title] = (acc[title] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topTitles = Object.entries(titleDistribution)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="p-6 bg-[#1a1a1a] min-h-full text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">HR Analytics Dashboard</h1>
        <TenantFilter selectedTenant={selectedTenant} onTenantChange={setSelectedTenant} />
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Workforce</p>
              <p className="text-4xl font-bold text-purple-400">{totalEmployees}</p>
            </div>
            <Users className="w-12 h-12 text-purple-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Active Employees</p>
              <p className="text-4xl font-bold text-green-400">{activeEmployees}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-green-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Avg Tenure (years)</p>
              <p className="text-4xl font-bold text-blue-400">{avgTenure}</p>
            </div>
            <Award className="w-12 h-12 text-blue-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">New Hires (12mo)</p>
              <p className="text-4xl font-bold text-yellow-400">{hiringTrend}</p>
            </div>
            <Calendar className="w-12 h-12 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Department Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Department Distribution</h2>
          <div className="space-y-3">
            {Object.entries(deptDistribution)
              .sort((a, b) => b[1] - a[1])
              .map(([dept, count]) => (
                <div key={dept} className="flex items-center justify-between">
                  <span className="text-sm">{dept}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-48 bg-[#1f1f1f] rounded-full h-4 overflow-hidden">
                      <div
                        className="bg-purple-600 h-full rounded-full"
                        style={{ width: `${(count / totalEmployees) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-bold text-purple-400 w-8 text-right">{count}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Top 5 Job Titles</h2>
          <div className="space-y-3">
            {topTitles.map(([title, count]) => (
              <div key={title} className="flex items-center justify-between">
                <span className="text-sm">{title}</span>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-[#1f1f1f] rounded-full h-4 overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full"
                      style={{ width: `${(count / totalEmployees) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold text-blue-400 w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Workforce Summary */}
      <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Workforce Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#1f1f1f] p-4 rounded">
            <p className="text-sm text-gray-400 mb-2">Employee Status Breakdown</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Active:</span>
                <span className="font-bold text-green-400">{employees.filter(e => e.status === 'ACTIVE').length}</span>
              </div>
              <div className="flex justify-between">
                <span>Inactive:</span>
                <span className="font-bold text-gray-400">{employees.filter(e => e.status === 'INACTIVE').length}</span>
              </div>
              <div className="flex justify-between">
                <span>On Leave:</span>
                <span className="font-bold text-yellow-400">{employees.filter(e => e.status === 'ON_LEAVE').length}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#1f1f1f] p-4 rounded">
            <p className="text-sm text-gray-400 mb-2">Tenure Distribution</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>&lt; 1 year:</span>
                <span className="font-bold text-blue-400">
                  {employees.filter(e => {
                    const tenure = (new Date().getTime() - new Date(e.hireDate).getTime()) / (1000 * 60 * 60 * 24 * 365);
                    return tenure < 1;
                  }).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span>1-3 years:</span>
                <span className="font-bold text-purple-400">
                  {employees.filter(e => {
                    const tenure = (new Date().getTime() - new Date(e.hireDate).getTime()) / (1000 * 60 * 60 * 24 * 365);
                    return tenure >= 1 && tenure < 3;
                  }).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span>3+ years:</span>
                <span className="font-bold text-green-400">
                  {employees.filter(e => {
                    const tenure = (new Date().getTime() - new Date(e.hireDate).getTime()) / (1000 * 60 * 60 * 24 * 365);
                    return tenure >= 3;
                  }).length}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#1f1f1f] p-4 rounded">
            <p className="text-sm text-gray-400 mb-2">Key Insights</p>
            <div className="space-y-2 text-sm">
              <p>✓ Departments: {Object.keys(deptDistribution).length}</p>
              <p>✓ Unique Titles: {Object.keys(titleDistribution).length}</p>
              <p>✓ Growth Rate: +{((hiringTrend / totalEmployees) * 100).toFixed(1)}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

