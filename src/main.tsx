import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/index.css';

function App() {
  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">HR Portal</h1>
          <p className="text-gray-400">HR Management and Analytics</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Employee Management */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-emerald-500 transition cursor-pointer">
            <h3 className="text-xl font-semibold mb-2">Employee Management</h3>
            <p className="text-gray-400 text-sm">Manage employee records and profiles</p>
          </div>

          {/* Recruitment */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-emerald-500 transition cursor-pointer">
            <h3 className="text-xl font-semibold mb-2">Recruitment</h3>
            <p className="text-gray-400 text-sm">Job postings and candidate tracking</p>
          </div>

          {/* Performance */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-emerald-500 transition cursor-pointer">
            <h3 className="text-xl font-semibold mb-2">Performance</h3>
            <p className="text-gray-400 text-sm">Reviews, goals, and feedback</p>
          </div>

          {/* Leave Management */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-emerald-500 transition cursor-pointer">
            <h3 className="text-xl font-semibold mb-2">Leave Management</h3>
            <p className="text-gray-400 text-sm">Approve and track leave requests</p>
          </div>

          {/* Payroll */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-emerald-500 transition cursor-pointer">
            <h3 className="text-xl font-semibold mb-2">Payroll</h3>
            <p className="text-gray-400 text-sm">Process payroll and compensation</p>
          </div>

          {/* Analytics */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-emerald-500 transition cursor-pointer">
            <h3 className="text-xl font-semibold mb-2">Analytics</h3>
            <p className="text-gray-400 text-sm">HR metrics and workforce insights</p>
          </div>

          {/* Organization */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-emerald-500 transition cursor-pointer">
            <h3 className="text-xl font-semibold mb-2">Organization</h3>
            <p className="text-gray-400 text-sm">Departments and org structure</p>
          </div>

          {/* Reports */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-emerald-500 transition cursor-pointer">
            <h3 className="text-xl font-semibold mb-2">Reports</h3>
            <p className="text-gray-400 text-sm">Generate HR reports and compliance</p>
          </div>

          {/* Settings */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-emerald-500 transition cursor-pointer">
            <h3 className="text-xl font-semibold mb-2">Settings</h3>
            <p className="text-gray-400 text-sm">Configure policies and workflows</p>
          </div>
        </div>

        <div className="mt-8 p-4 bg-emerald-900/20 border border-emerald-500/30 rounded">
          <p className="text-emerald-400 text-sm">
            <strong>Status:</strong> HR Portal is running successfully on port 3024
          </p>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

