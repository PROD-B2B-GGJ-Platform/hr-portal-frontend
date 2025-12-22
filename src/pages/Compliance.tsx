import React, { useState, useEffect, useCallback } from 'react';
import { FileCheck, Shield, AlertTriangle, CheckCircle } from 'lucide-react';
import { TenantFilter } from '../components/TenantFilter';

interface PolicyAcknowledgment {
  id: string;
  employee_id: string;
  policy_name: string;
  policy_version: string;
  acknowledged_date: string;
  acknowledgment_type: string;
}

interface ComplianceDocument {
  id: string;
  employee_id: string;
  document_type: string;
  document_number: string;
  issue_date: string;
  expiry_date: string | null;
  issuing_authority: string;
  status: string;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
}

export function Compliance() {
  const [acknowledgments, setAcknowledgments] = useState<PolicyAcknowledgment[]>([]);
  const [documents, setDocuments] = useState<ComplianceDocument[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedTenant, setSelectedTenant] = useState('5006b15c-4549-4858-b694-398064967fbc');
  const [view, setView] = useState<'policies' | 'documents'>('policies');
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

      const [acksRes, docsRes, empRes] = await Promise.all([
        fetch('http://localhost:8095/api/v1/hr/policy-acknowledgments', { headers }),
        fetch('http://localhost:8095/api/v1/hr/compliance-documents', { headers }),
        fetch('http://localhost:8095/api/v1/employees?size=1000', { headers })
      ]);

      if (acksRes.ok) setAcknowledgments(await acksRes.json());
      if (docsRes.ok) setDocuments(await docsRes.json());
      if (empRes.ok) {
        const data = await empRes.json();
        setEmployees(data.content || data);
      }
    } catch (error) {
      console.error('Error fetching compliance data:', error);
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

  const uniquePolicies = Array.from(new Set(acknowledgments.map(a => a.policy_name)));
  const expiringDocs = documents.filter(d => {
    if (!d.expiry_date) return false;
    const daysUntilExpiry = Math.floor((new Date(d.expiry_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 90 && daysUntilExpiry > 0;
  }).length;

  return (
    <div className="p-6 bg-[#1a1a1a] min-h-full text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Compliance & Audit</h1>
        <TenantFilter selectedTenant={selectedTenant} onTenantChange={setSelectedTenant} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Acknowledgments</p>
              <p className="text-4xl font-bold text-purple-400">{acknowledgments.length}</p>
            </div>
            <FileCheck className="w-12 h-12 text-purple-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Active Policies</p>
              <p className="text-4xl font-bold text-blue-400">{uniquePolicies.length}</p>
            </div>
            <Shield className="w-12 h-12 text-blue-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Expiring Soon</p>
              <p className="text-4xl font-bold text-yellow-400">{expiringDocs}</p>
            </div>
            <AlertTriangle className="w-12 h-12 text-yellow-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Compliance Docs</p>
              <p className="text-4xl font-bold text-green-400">{documents.length}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setView('policies')}
          className={`px-6 py-2 rounded ${view === 'policies' ? 'bg-purple-600' : 'bg-[#2a2a2a] hover:bg-[#3a3a3a]'}`}
        >
          Policy Acknowledgments
        </button>
        <button
          onClick={() => setView('documents')}
          className={`px-6 py-2 rounded ${view === 'documents' ? 'bg-purple-600' : 'bg-[#2a2a2a] hover:bg-[#3a3a3a]'}`}
        >
          Compliance Documents
        </button>
      </div>

      <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">
          {view === 'policies' ? 'Policy Acknowledgments' : 'Compliance Documents'}
        </h2>
        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : view === 'policies' ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1f1f1f]">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Employee</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Policy Name</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Version</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Acknowledged Date</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Type</th>
                </tr>
              </thead>
              <tbody>
                {acknowledgments.map((ack) => (
                  <tr key={ack.id} className="border-b border-[#3a3a3a] hover:bg-[#252525]">
                    <td className="px-4 py-3 text-sm">{getEmployeeName(ack.employee_id)}</td>
                    <td className="px-4 py-3 text-sm font-semibold">{ack.policy_name}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="bg-blue-600 px-2 py-1 rounded text-xs">{ack.policy_version}</span>
                    </td>
                    <td className="px-4 py-3 text-center text-sm">
                      {new Date(ack.acknowledged_date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="bg-purple-600 px-2 py-1 rounded text-xs">{ack.acknowledgment_type}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1f1f1f]">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Employee</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Document Type</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Document Number</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Issuing Authority</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Issue Date</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Expiry Date</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id} className="border-b border-[#3a3a3a] hover:bg-[#252525]">
                    <td className="px-4 py-3 text-sm">{getEmployeeName(doc.employee_id)}</td>
                    <td className="px-4 py-3 text-sm font-semibold">{doc.document_type.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 text-sm">{doc.document_number}</td>
                    <td className="px-4 py-3 text-sm text-gray-400">{doc.issuing_authority}</td>
                    <td className="px-4 py-3 text-center text-sm">
                      {new Date(doc.issue_date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center text-sm">
                      {doc.expiry_date ? new Date(doc.expiry_date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded text-xs ${
                        doc.status === 'VALID' ? 'bg-green-600' : 
                        doc.status === 'EXPIRING_SOON' ? 'bg-yellow-600' : 'bg-red-600'
                      }`}>
                        {doc.status}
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

