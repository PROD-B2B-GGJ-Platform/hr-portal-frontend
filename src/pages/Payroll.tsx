import { useState } from 'react';
import { DollarSign, TrendingUp, Users, Calendar, AlertCircle, FileText } from 'lucide-react';
import { TenantFilter } from '../components/TenantFilter';

export function Payroll() {
  const [selectedTenant, setSelectedTenant] = useState('5006b15c-4549-4858-b694-398064967fbc');

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Payroll Management
          </h1>
          <p className="text-gray-400 text-sm">
            Manage employee compensation, payroll processing & tax administration
          </p>
        </div>
        <TenantFilter selectedTenant={selectedTenant} onTenantChange={setSelectedTenant} />
      </div>

      {/* Info Banner */}
      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-6 mb-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-yellow-400 font-semibold mb-2">Payroll Data Pending Setup</h3>
            <p className="text-yellow-300/80 text-sm mb-3">
              Payroll records are linked to user accounts in the <code className="bg-yellow-500/20 px-2 py-0.5 rounded">ggj_users</code> table. 
              User provisioning is managed by the Security Cluster's Identity Provisioning Service.
            </p>
            <p className="text-yellow-300/80 text-sm mb-3">
              Once employee user accounts are created, payroll records will automatically appear here with:
            </p>
            <ul className="list-disc list-inside text-yellow-300/80 text-sm space-y-1">
              <li>Monthly salary breakdowns and payslips</li>
              <li>Tax deductions and withholdings</li>
              <li>Bonus and overtime payments</li>
              <li>Year-to-date summaries and reports</li>
              <li>Payroll processing history</li>
            </ul>
            <div className="mt-4 pt-4 border-t border-yellow-500/20">
              <p className="text-yellow-300/80 text-sm font-medium">Integration Requirements:</p>
              <div className="mt-2 space-y-1 text-sm text-yellow-300/70">
                <p>✅ Database schema: <code className="bg-yellow-500/20 px-1.5 py-0.5 rounded text-xs">ggj_payroll_records</code> table exists</p>
                <p>✅ Payroll Integration Service: Running on port 8099</p>
                <p>⏳ User provisioning: Requires Security Cluster integration</p>
                <p>⏳ Employee-User mapping: <code className="bg-yellow-500/20 px-1.5 py-0.5 rounded text-xs">employee_id → user_id</code> linkage needed</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Placeholder Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-400 text-xs uppercase tracking-wider">Total Payroll</p>
            <DollarSign className="w-5 h-5 text-green-400" />
          </div>
          <p className="text-2xl font-bold text-white">$XXX,XXX</p>
          <p className="text-xs text-gray-500 mt-1">This month</p>
        </div>

        <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-400 text-xs uppercase tracking-wider">Employees Paid</p>
            <Users className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-white">--</p>
          <p className="text-xs text-gray-500 mt-1">This period</p>
        </div>

        <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-400 text-xs uppercase tracking-wider">Avg Salary</p>
            <TrendingUp className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-2xl font-bold text-white">$X,XXX</p>
          <p className="text-xs text-gray-500 mt-1">Per employee</p>
        </div>

        <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-400 text-xs uppercase tracking-wider">Next Payroll</p>
            <Calendar className="w-5 h-5 text-yellow-400" />
          </div>
          <p className="text-2xl font-bold text-white">-- days</p>
          <p className="text-xs text-gray-500 mt-1">Until processing</p>
        </div>
      </div>

      {/* Sample Payroll Structure */}
      <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-6 mb-6">
        <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-purple-400" />
          Payroll Structure (Sample)
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Gross Pay */}
          <div>
            <h3 className="text-green-400 font-semibold mb-3">Gross Pay Components</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 bg-[#1a1a1a] rounded">
                <span className="text-sm text-gray-400">Base Salary</span>
                <span className="text-sm text-white font-medium">$XX,XXX</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-[#1a1a1a] rounded">
                <span className="text-sm text-gray-400">Bonuses</span>
                <span className="text-sm text-white font-medium">$X,XXX</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-[#1a1a1a] rounded">
                <span className="text-sm text-gray-400">Overtime</span>
                <span className="text-sm text-white font-medium">$XXX</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-[#1a1a1a] rounded border-t border-[#3a3a3a] mt-2">
                <span className="text-sm text-green-400 font-semibold">Total Gross</span>
                <span className="text-sm text-green-400 font-bold">$XX,XXX</span>
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div>
            <h3 className="text-orange-400 font-semibold mb-3">Deductions</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 bg-[#1a1a1a] rounded">
                <span className="text-sm text-gray-400">Federal Tax</span>
                <span className="text-sm text-white font-medium">$X,XXX</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-[#1a1a1a] rounded">
                <span className="text-sm text-gray-400">State Tax</span>
                <span className="text-sm text-white font-medium">$XXX</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-[#1a1a1a] rounded">
                <span className="text-sm text-gray-400">Benefits</span>
                <span className="text-sm text-white font-medium">$XXX</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-[#1a1a1a] rounded">
                <span className="text-sm text-gray-400">401(k)</span>
                <span className="text-sm text-white font-medium">$XXX</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-[#1a1a1a] rounded border-t border-[#3a3a3a] mt-2">
                <span className="text-sm text-orange-400 font-semibold">Total Deductions</span>
                <span className="text-sm text-orange-400 font-bold">$X,XXX</span>
              </div>
            </div>
          </div>

          {/* Net Pay */}
          <div>
            <h3 className="text-blue-400 font-semibold mb-3">Net Pay</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 bg-[#1a1a1a] rounded">
                <span className="text-sm text-gray-400">Gross Pay</span>
                <span className="text-sm text-white font-medium">$XX,XXX</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-[#1a1a1a] rounded">
                <span className="text-sm text-gray-400">Total Deductions</span>
                <span className="text-sm text-white font-medium">-$X,XXX</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-500/10 rounded border border-blue-500/30 mt-2">
                <span className="text-sm text-blue-400 font-bold">Net Pay (Take Home)</span>
                <span className="text-lg text-blue-400 font-bold">$XX,XXX</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payroll Schedule Placeholder */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-6">
          <h3 className="text-white font-semibold mb-4">Payroll Schedule</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-lg">
              <div>
                <p className="text-white font-medium">Next Payroll</p>
                <p className="text-xs text-gray-500 mt-1">Processing date</p>
              </div>
              <span className="text-purple-400 font-bold">--/--/----</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-lg">
              <div>
                <p className="text-white font-medium">Pay Period</p>
                <p className="text-xs text-gray-500 mt-1">Current period</p>
              </div>
              <span className="text-gray-400">--/-- to --/--</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-lg">
              <div>
                <p className="text-white font-medium">Frequency</p>
                <p className="text-xs text-gray-500 mt-1">Payment schedule</p>
              </div>
              <span className="text-gray-400">Bi-weekly</span>
            </div>
          </div>
        </div>

        <div className="bg-[#252525] border border-[#3a3a3a] rounded-lg p-6">
          <h3 className="text-white font-semibold mb-4">Tax Summary (YTD)</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-lg">
              <span className="text-gray-400">Federal Tax Withheld</span>
              <span className="text-white font-medium">$XX,XXX</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-lg">
              <span className="text-gray-400">State Tax Withheld</span>
              <span className="text-white font-medium">$X,XXX</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-lg">
              <span className="text-gray-400">Social Security</span>
              <span className="text-white font-medium">$X,XXX</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-lg">
              <span className="text-gray-400">Medicare</span>
              <span className="text-white font-medium">$X,XXX</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
