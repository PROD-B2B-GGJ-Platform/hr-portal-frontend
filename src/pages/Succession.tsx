import React, { useState, useEffect, useCallback } from 'react';
import { Target, Users, AlertCircle } from 'lucide-react';
import { TenantFilter } from '../components/TenantFilter';

interface SuccessionPlan {
  id: string;
  position_title: string;
  current_holder_id: string;
  criticality: string;
  risk_level: string;
  successor_1_id: string;
  successor_1_readiness: string;
  successor_2_id: string;
  successor_2_readiness: string;
  successor_3_id: string;
  successor_3_readiness: string;
  development_plan: string;
  last_reviewed: string;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
}

export function Succession() {
  const [plans, setPlans] = useState<SuccessionPlan[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedTenant, setSelectedTenant] = useState('5006b15c-4549-4858-b694-398064967fbc');
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<SuccessionPlan | null>(null);
  
  const token = sessionStorage.getItem('access_token');

  const fetchData = useCallback(async (tenantId: string) => {
    setLoading(true);
    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        'X-Tenant-ID': tenantId,
      };

      const [plansRes, empRes] = await Promise.all([
        fetch('http://localhost:8095/api/v1/hr/succession-plans', { headers }),
        fetch('http://localhost:8095/api/v1/employees?size=1000', { headers })
      ]);

      if (plansRes.ok) setPlans(await plansRes.json());
      if (empRes.ok) {
        const data = await empRes.json();
        setEmployees(data.content || data);
      }
    } catch (error) {
      console.error('Error fetching succession data:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData(selectedTenant);
  }, [selectedTenant, fetchData]);

  const getEmployeeName = (id: string) => {
    if (!id) return 'Not Assigned';
    const emp = employees.find(e => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
  };

  const getCriticalityColor = (level: string) => {
    return level === 'HIGH' ? 'bg-red-600' : level === 'MEDIUM' ? 'bg-yellow-600' : 'bg-green-600';
  };

  const getReadinessColor = (readiness: string) => {
    if (readiness === 'READY_NOW') return 'bg-green-600';
    if (readiness === 'READY_1_YEAR') return 'bg-blue-600';
    if (readiness === 'READY_2_YEARS') return 'bg-yellow-600';
    return 'bg-gray-600';
  };

  return (
    <div className="p-6 bg-[#1a1a1a] min-h-full text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Succession Planning</h1>
        <TenantFilter selectedTenant={selectedTenant} onTenantChange={setSelectedTenant} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Critical Positions</p>
              <p className="text-4xl font-bold text-red-400">
                {plans.filter(p => p.criticality === 'HIGH').length}
              </p>
            </div>
            <AlertCircle className="w-12 h-12 text-red-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Ready Now Successors</p>
              <p className="text-4xl font-bold text-green-400">
                {plans.filter(p => p.successor_1_readiness === 'READY_NOW').length}
              </p>
            </div>
            <Target className="w-12 h-12 text-green-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Plans</p>
              <p className="text-4xl font-bold text-purple-400">{plans.length}</p>
            </div>
            <Users className="w-12 h-12 text-purple-600" />
          </div>
        </div>
      </div>

      <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Succession Plans</h2>
        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : plans.length === 0 ? (
          <p className="text-gray-400">No succession plans found.</p>
        ) : (
          <div className="space-y-4">
            {plans.map((plan) => (
              <div key={plan.id} className="bg-[#1f1f1f] p-6 rounded-lg">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold mb-2">{plan.position_title}</h3>
                    <p className="text-sm text-gray-400">
                      Current Holder: <span className="text-white font-semibold">{getEmployeeName(plan.current_holder_id)}</span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className={`${getCriticalityColor(plan.criticality)} px-3 py-1 rounded text-xs font-semibold`}>
                      {plan.criticality} CRITICALITY
                    </span>
                    <span className={`${getCriticalityColor(plan.risk_level)} px-3 py-1 rounded text-xs font-semibold`}>
                      {plan.risk_level} RISK
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="bg-[#2a2a2a] p-4 rounded">
                    <p className="text-xs text-gray-400 mb-2">Primary Successor</p>
                    <p className="font-semibold mb-2">{getEmployeeName(plan.successor_1_id)}</p>
                    <span className={`${getReadinessColor(plan.successor_1_readiness)} px-2 py-1 rounded text-xs`}>
                      {plan.successor_1_readiness?.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="bg-[#2a2a2a] p-4 rounded">
                    <p className="text-xs text-gray-400 mb-2">Secondary Successor</p>
                    <p className="font-semibold mb-2">{getEmployeeName(plan.successor_2_id)}</p>
                    {plan.successor_2_readiness && (
                      <span className={`${getReadinessColor(plan.successor_2_readiness)} px-2 py-1 rounded text-xs`}>
                        {plan.successor_2_readiness.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>

                  <div className="bg-[#2a2a2a] p-4 rounded">
                    <p className="text-xs text-gray-400 mb-2">Tertiary Successor</p>
                    <p className="font-semibold mb-2">{getEmployeeName(plan.successor_3_id)}</p>
                    {plan.successor_3_readiness && (
                      <span className={`${getReadinessColor(plan.successor_3_readiness)} px-2 py-1 rounded text-xs`}>
                        {plan.successor_3_readiness.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setSelectedPlan(plan)}
                  className="text-purple-400 hover:text-purple-300 text-sm underline"
                >
                  View Development Plan
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Development Plan Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setSelectedPlan(null)}>
          <div className="bg-[#2a2a2a] rounded-lg p-8 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-4">Development Plan</h2>
            <h3 className="text-lg font-semibold mb-2">{selectedPlan.position_title}</h3>
            <p className="bg-[#1f1f1f] p-4 rounded mb-4">{selectedPlan.development_plan}</p>
            <p className="text-sm text-gray-400 mb-4">
              Last Reviewed: {new Date(selectedPlan.last_reviewed).toLocaleDateString()}
            </p>
            <button
              onClick={() => setSelectedPlan(null)}
              className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

