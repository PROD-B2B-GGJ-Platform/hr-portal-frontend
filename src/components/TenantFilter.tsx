import { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';

interface TenantFilterProps {
  selectedTenant: string;
  onTenantChange: (tenantId: string) => void;
}

interface Organization {
  id: string;
  name: string;
  slug: string;
}

export function TenantFilter({ selectedTenant, onTenantChange }: TenantFilterProps) {
  const [tenants, setTenants] = useState<Organization[]>([]);

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    try {
      const response = await fetch('http://localhost:8002/api/v1/organizations');
      if (response.ok) {
        const data = await response.json();
        setTenants(data);
      }
    } catch (error) {
      console.error('Error fetching tenants:', error);
      // Fallback to TechCorp
      setTenants([{
        id: '5006b15c-4549-4858-b694-398064967fbc',
        name: 'TechCorp Inc.',
        slug: 'techcorp'
      }]);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Building2 className="w-4 h-4 text-gray-400" />
      <select
        value={selectedTenant}
        onChange={(e) => onTenantChange(e.target.value)}
        className="px-4 py-2 bg-[#252525] border border-[#3a3a3a] text-white rounded-lg text-sm focus:outline-none focus:border-purple-500"
      >
        <option value="all">All Tenants</option>
        {tenants.map(tenant => (
          <option key={tenant.id} value={tenant.id}>
            {tenant.name}
          </option>
        ))}
      </select>
    </div>
  );
}

