import React, { useState, useEffect, useCallback } from 'react';
import { GraduationCap, Award, Code, Languages } from 'lucide-react';
import { TenantFilter } from '../components/TenantFilter';

interface Qualification {
  id: string;
  employee_id: string;
  qualification_type: string;
  qualification_name: string;
  institution: string;
  field_of_study: string;
  end_date: string;
  grade_or_score: string;
  is_verified: boolean;
}

interface Skill {
  id: string;
  employee_id: string;
  skill_name: string;
  skill_category: string;
  proficiency_level: string;
  years_of_experience: number;
  is_primary: boolean;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
}

export function Qualifications() {
  const [qualifications, setQualifications] = useState<Qualification[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedTenant, setSelectedTenant] = useState('5006b15c-4549-4858-b694-398064967fbc');
  const [selectedView, setSelectedView] = useState<'qualifications' | 'skills'>('qualifications');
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

      const [qualsRes, skillsRes, employeesRes] = await Promise.all([
        fetch('http://localhost:8095/api/v1/hr/qualifications', { headers }),
        fetch('http://localhost:8095/api/v1/hr/skills', { headers }),
        fetch('http://localhost:8095/api/v1/employees?size=1000', { headers })
      ]);

      if (qualsRes.ok) setQualifications(await qualsRes.json());
      if (skillsRes.ok) setSkills(await skillsRes.json());
      if (employeesRes.ok) {
        const data = await employeesRes.json();
        setEmployees(data.content || data);
      }
    } catch (error) {
      console.error('Error fetching qualifications data:', error);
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

  const getProficiencyColor = (level: string) => {
    switch (level) {
      case 'EXPERT': return 'bg-purple-600';
      case 'ADVANCED': return 'bg-blue-600';
      case 'INTERMEDIATE': return 'bg-green-600';
      default: return 'bg-gray-600';
    }
  };

  const skillsByCategory = skills.reduce((acc, skill) => {
    if (!acc[skill.skill_category]) acc[skill.skill_category] = [];
    acc[skill.skill_category].push(skill);
    return acc;
  }, {} as Record<string, Skill[]>);

  return (
    <div className="p-6 bg-[#1a1a1a] min-h-full text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Qualifications & Skills</h1>
        <TenantFilter selectedTenant={selectedTenant} onTenantChange={setSelectedTenant} />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Qualifications</p>
              <p className="text-4xl font-bold text-purple-400">{qualifications.length}</p>
            </div>
            <GraduationCap className="w-12 h-12 text-purple-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Verified Credentials</p>
              <p className="text-4xl font-bold text-green-400">
                {qualifications.filter(q => q.is_verified).length}
              </p>
            </div>
            <Award className="w-12 h-12 text-green-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Skills</p>
              <p className="text-4xl font-bold text-blue-400">{skills.length}</p>
            </div>
            <Code className="w-12 h-12 text-blue-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Expert Level Skills</p>
              <p className="text-4xl font-bold text-yellow-400">
                {skills.filter(s => s.proficiency_level === 'EXPERT').length}
              </p>
            </div>
            <Languages className="w-12 h-12 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setSelectedView('qualifications')}
          className={`px-6 py-2 rounded ${
            selectedView === 'qualifications' ? 'bg-purple-600' : 'bg-[#2a2a2a] hover:bg-[#3a3a3a]'
          }`}
        >
          Qualifications & Certifications
        </button>
        <button
          onClick={() => setSelectedView('skills')}
          className={`px-6 py-2 rounded ${
            selectedView === 'skills' ? 'bg-purple-600' : 'bg-[#2a2a2a] hover:bg-[#3a3a3a]'
          }`}
        >
          Skills Matrix
        </button>
      </div>

      {/* Content */}
      {selectedView === 'qualifications' ? (
        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Employee Qualifications</h2>
          {loading ? (
            <p className="text-gray-400">Loading...</p>
          ) : qualifications.length === 0 ? (
            <p className="text-gray-400">No qualifications found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#1f1f1f]">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Employee</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Type</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Qualification</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Institution</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Field</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold">Year</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold">Grade</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold">Verified</th>
                  </tr>
                </thead>
                <tbody>
                  {qualifications.map((qual) => (
                    <tr key={qual.id} className="border-b border-[#3a3a3a] hover:bg-[#252525]">
                      <td className="px-4 py-3 text-sm">{getEmployeeName(qual.employee_id)}</td>
                      <td className="px-4 py-3">
                        <span className="bg-purple-600 px-2 py-1 rounded text-xs">{qual.qualification_type}</span>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold">{qual.qualification_name}</td>
                      <td className="px-4 py-3 text-sm text-gray-400">{qual.institution}</td>
                      <td className="px-4 py-3 text-sm">{qual.field_of_study}</td>
                      <td className="px-4 py-3 text-center text-sm">
                        {qual.end_date ? new Date(qual.end_date).getFullYear() : 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-center text-sm">{qual.grade_or_score}</td>
                      <td className="px-4 py-3 text-center">
                        {qual.is_verified ? (
                          <span className="text-green-400 text-lg">✓</span>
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
      ) : (
        <div className="space-y-6">
          {Object.entries(skillsByCategory).map(([category, categorySkills]) => (
            <div key={category} className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">{category} Skills</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categorySkills.map((skill) => (
                  <div key={skill.id} className="bg-[#1f1f1f] p-4 rounded">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-semibold">{skill.skill_name}</p>
                      <span className={`${getProficiencyColor(skill.proficiency_level)} px-2 py-1 rounded text-xs`}>
                        {skill.proficiency_level}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400 mb-1">{getEmployeeName(skill.employee_id)}</p>
                    <p className="text-xs text-gray-500">{skill.years_of_experience?.toFixed(1)} years experience</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

