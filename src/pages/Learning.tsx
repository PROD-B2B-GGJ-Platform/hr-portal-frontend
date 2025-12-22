import React, { useState, useEffect, useCallback } from 'react';
import { BookOpen, DollarSign, Award, TrendingUp } from 'lucide-react';
import { TenantFilter } from '../components/TenantFilter';

interface Training {
  id: string;
  employeeId: string;
  trainingName: string;
  trainingProvider: string;
  trainingType: string;
  startDate: string;
  endDate: string;
  durationHours: number;
  cost: number;
  status: string;
  certificateObtained: boolean;
  fundedBy: string;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
}

export function Learning() {
  const [trainings, setTrainings] = useState<Training[]>([]);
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

      const [trainingsRes, employeesRes] = await Promise.all([
        fetch('http://localhost:8095/api/v1/hr/training-history', { headers }),
        fetch('http://localhost:8095/api/v1/employees?size=1000', { headers })
      ]);

      if (trainingsRes.ok) {
        const trainingsData = await trainingsRes.json();
        setTrainings(trainingsData);
      }

      if (employeesRes.ok) {
        const employeesData = await employeesRes.json();
        setEmployees(employeesData.content || employeesData);
      }
    } catch (error) {
      console.error('Error fetching training data:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData(selectedTenant);
  }, [selectedTenant, fetchData]);

  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown';
  };

  const totalSpent = trainings.reduce((sum, t) => sum + (t.cost || 0), 0);
  const completedTrainings = trainings.filter(t => t.status === 'COMPLETED').length;
  const certificatesEarned = trainings.filter(t => t.certificateObtained).length;
  const avgCost = trainings.length > 0 ? totalSpent / trainings.length : 0;

  const trainingByType = trainings.reduce((acc, t) => {
    acc[t.trainingType] = (acc[t.trainingType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="p-6 bg-[#1a1a1a] min-h-full text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Learning & Development</h1>
        <TenantFilter selectedTenant={selectedTenant} onTenantChange={setSelectedTenant} />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Training Budget Spent</p>
              <p className="text-3xl font-bold text-green-400">${totalSpent.toLocaleString()}</p>
            </div>
            <DollarSign className="w-12 h-12 text-green-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Completed Trainings</p>
              <p className="text-4xl font-bold text-blue-400">{completedTrainings}</p>
            </div>
            <BookOpen className="w-12 h-12 text-blue-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Certificates Earned</p>
              <p className="text-4xl font-bold text-purple-400">{certificatesEarned}</p>
            </div>
            <Award className="w-12 h-12 text-purple-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Avg Cost per Training</p>
              <p className="text-3xl font-bold text-yellow-400">${avgCost.toLocaleString(undefined, {maximumFractionDigits: 0})}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Training by Type */}
      <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">Training by Type</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Object.entries(trainingByType).map(([type, count]) => (
            <div key={type} className="text-center bg-[#1f1f1f] p-4 rounded">
              <p className="text-2xl font-bold text-purple-400">{count}</p>
              <p className="text-xs text-gray-400 mt-1">{type}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Training History Table */}
      <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Training History</h2>
        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : trainings.length === 0 ? (
          <p className="text-gray-400">No training records found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1f1f1f]">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Employee</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Training Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Provider</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Type</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Duration (hrs)</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Cost</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Status</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Certificate</th>
                </tr>
              </thead>
              <tbody>
                {trainings.map((training) => (
                  <tr key={training.id} className="border-b border-[#3a3a3a] hover:bg-[#252525]">
                    <td className="px-4 py-3 text-sm">{getEmployeeName(training.employeeId)}</td>
                    <td className="px-4 py-3 text-sm font-semibold">{training.trainingName}</td>
                    <td className="px-4 py-3 text-sm text-gray-400">{training.trainingProvider}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="bg-purple-600 px-2 py-1 rounded text-xs">{training.trainingType}</span>
                    </td>
                    <td className="px-4 py-3 text-center text-sm">{training.durationHours}</td>
                    <td className="px-4 py-3 text-center text-sm font-semibold text-green-400">
                      ${training.cost.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded text-xs ${
                        training.status === 'COMPLETED' ? 'bg-green-600' : 
                        training.status === 'IN_PROGRESS' ? 'bg-blue-600' : 'bg-gray-600'
                      }`}>
                        {training.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {training.certificateObtained ? (
                        <span className="text-green-400">✓</span>
                      ) : (
                        <span className="text-gray-600">-</span>
                      )}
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

