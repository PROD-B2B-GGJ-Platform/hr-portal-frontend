import React, { useState, useEffect, useCallback } from 'react';
import { Building2, Clock, Calendar } from 'lucide-react';
import { TenantFilter } from '../components/TenantFilter';

interface ProjectAllocation {
  id: string;
  projectId: string;
  employeeId: string;
  role: string;
  allocationPercentage: number;
  startDate: string;
  endDate: string;
  status: string;
  isBillable: boolean;
}

interface Project {
  id: string;
  projectCode: string;
  projectName: string;
  clientName: string;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
}

export function ProjectTimeline() {
  const [allocations, setAllocations] = useState<ProjectAllocation[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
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

      const [allocRes, projRes, empRes] = await Promise.all([
        fetch('http://localhost:8095/api/v1/allocations?size=1000', { headers }),
        fetch('http://localhost:8095/api/v1/projects?size=1000', { headers }),
        fetch('http://localhost:8095/api/v1/employees?size=1000', { headers })
      ]);

      if (allocRes.ok) {
        const data = await allocRes.json();
        setAllocations(data.content || data);
      }
      if (projRes.ok) {
        const data = await projRes.json();
        setProjects(data.content || data);
      }
      if (empRes.ok) {
        const data = await empRes.json();
        setEmployees(data.content || data);
      }
    } catch (error) {
      console.error('Error fetching project timeline:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData(selectedTenant);
  }, [selectedTenant, fetchData]);

  const getEmployeeName = (id: string) => {
    const emp = employees.find(e => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
  };

  const getProjectName = (id: string) => {
    const proj = projects.find(p => p.id === id);
    return proj ? `${proj.projectName} (${proj.projectCode})` : 'Unknown';
  };

  const getDuration = (start: string, end: string) => {
    const days = Math.floor((new Date(end).getTime() - new Date(start).getTime()) / (1000 * 60 * 60 * 24));
    return `${Math.floor(days / 30)} months`;
  };

  return (
    <div className="p-6 bg-[#1a1a1a] min-h-full text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Employee Project Timeline</h1>
        <TenantFilter selectedTenant={selectedTenant} onTenantChange={setSelectedTenant} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Allocations</p>
              <p className="text-4xl font-bold text-purple-400">{allocations.length}</p>
            </div>
            <Building2 className="w-12 h-12 text-purple-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Active Projects</p>
              <p className="text-4xl font-bold text-blue-400">{projects.length}</p>
            </div>
            <Calendar className="w-12 h-12 text-blue-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Billable Allocations</p>
              <p className="text-4xl font-bold text-green-400">
                {allocations.filter(a => a.isBillable).length}
              </p>
            </div>
            <Clock className="w-12 h-12 text-green-600" />
          </div>
        </div>
      </div>

      <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Project Allocations</h2>
        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : allocations.length === 0 ? (
          <p className="text-gray-400">No project allocations found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1f1f1f]">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Employee</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Project</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Role</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Allocation %</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Period</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Duration</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((alloc) => (
                  <tr key={alloc.id} className="border-b border-[#3a3a3a] hover:bg-[#252525]">
                    <td className="px-4 py-3 text-sm">{getEmployeeName(alloc.employeeId)}</td>
                    <td className="px-4 py-3 text-sm font-semibold">{getProjectName(alloc.projectId)}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="bg-purple-600 px-2 py-1 rounded text-xs">{alloc.role}</span>
                    </td>
                    <td className="px-4 py-3 text-center text-lg font-bold text-blue-400">
                      {alloc.allocationPercentage}%
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-400">
                      {new Date(alloc.startDate).toLocaleDateString()} - {new Date(alloc.endDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center text-sm">
                      {getDuration(alloc.startDate, alloc.endDate)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded text-xs ${
                        alloc.status === 'ACTIVE' ? 'bg-green-600' : 'bg-gray-600'
                      }`}>
                        {alloc.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

