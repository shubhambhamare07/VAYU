import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Organization {
  id: string;
  entityName: string;
  primaryDomain: string;
  billingPlan: string;
  dataResidency: string;
  require2FA: boolean;
  sessionTimeout: string;
  ipAllowlist: boolean;
}

export default function Organization() {
  const [users, setUsers] = useState<User[]>([]);
  const [org, setOrg] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = async () => {
    try {
      const [usersData, orgData] = await Promise.all([
        api.get('/settings/users'),
        api.get('/settings/org')
      ]);
      setUsers(usersData);
      setOrg(orgData);
    } catch (err) {
      console.error('Failed to load organization settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdatePolicy = async (key: string, value: any) => {
    if (!org) return;
    try {
      const updated = await api.post('/settings/org', {
        [key]: value
      });
      setOrg(updated);
    } catch (err) {
      console.error('Failed to update organization policy:', err);
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getRoleBadge = (role: string) => {
    const isSpecial = role === 'Administrator' || role === 'Global Admin';
    return (
      <span className={`inline-flex items-center px-sm py-[2px] rounded border font-label-sm text-label-sm uppercase tracking-wider ${
        isSpecial ? 'bg-secondary-container text-on-secondary-container border-outline-variant' : 'bg-surface-container-high text-on-surface border-outline-variant'
      }`}>
        {role}
      </span>
    );
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading || !org) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-background">
          <div className="flex flex-col items-center gap-md">
            <span className="material-symbols-outlined animate-spin text-[32px] text-primary">progress_activity</span>
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Syncing Active Access Directory...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-full p-margin gap-margin">
        
        {/* Header Section */}
        <div className="flex justify-between items-end border-b border-outline-variant pb-md">
          <div>
            <h1 className="font-display-sm text-display-sm text-on-surface font-semibold">Organization</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">Manage team access, roles, and security policies.</p>
          </div>
          <div className="flex gap-md">
            <button className="px-md py-sm rounded border border-outline-variant text-on-surface hover:bg-surface-container-high transition-colors font-label-md text-label-md uppercase tracking-wider cursor-pointer shadow-sm">
              Export Audit Log
            </button>
            <button className="px-md py-sm rounded bg-primary text-on-primary hover:bg-surface-variant transition-colors font-label-md text-label-md uppercase tracking-wider flex items-center gap-sm cursor-pointer shadow-sm">
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              Invite User
            </button>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-margin">
          
          {/* Left Column: Users & Teams */}
          <div className="lg:col-span-2 flex flex-col gap-margin">
            
            {/* Users List Card */}
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden flex flex-col h-[500px] shadow-sm animate-fade-in">
              <div className="p-lg border-b border-outline-variant bg-surface-bright flex justify-between items-center">
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Active Users</h2>
                <div className="relative w-64">
                  <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">search</span>
                  <input 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-lg pr-sm py-xs rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors" 
                    placeholder="Search users..." 
                    type="text"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-lowest sticky top-0 z-10 border-b border-outline-variant">
                    <tr>
                      <th className="py-sm px-lg font-label-md text-label-md text-on-surface-variant uppercase tracking-wider w-1/3 font-semibold">User</th>
                      <th className="py-sm px-lg font-label-md text-label-md text-on-surface-variant uppercase tracking-wider w-1/4 font-semibold">Role</th>
                      <th className="py-sm px-lg font-label-md text-label-md text-on-surface-variant uppercase tracking-wider w-1/4 font-semibold">Department</th>
                      <th className="py-sm px-lg font-label-md text-label-md text-on-surface-variant uppercase tracking-wider text-right font-semibold">Last Active</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="border-b border-outline-variant hover:bg-surface-container-low transition-colors group cursor-pointer">
                        <td className="py-md px-lg">
                          <div className="flex items-center gap-md">
                            <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label-md text-label-md font-semibold">
                              {getInitials(user.name)}
                            </div>
                            <div>
                              <div className="font-body-md text-body-md font-semibold text-on-surface">{user.name}</div>
                              <div className="font-label-sm text-label-sm text-on-surface-variant font-mono">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-md px-lg">
                          {getRoleBadge(user.role)}
                        </td>
                        <td className="py-md px-lg font-body-md text-body-md text-on-surface-variant">Operations</td>
                        <td className="py-md px-lg text-right font-label-md text-label-md text-on-surface-variant">
                          <div className="flex items-center justify-end gap-sm font-mono">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            Now
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="p-sm border-t border-outline-variant bg-surface-bright flex justify-between items-center text-label-sm font-label-sm text-on-surface-variant">
                <span className="font-mono">Showing 1-{filteredUsers.length} of {users.length} Users</span>
                <div className="flex gap-xs">
                  <button className="p-xs hover:bg-surface-container-high rounded transition-colors disabled:opacity-50" disabled>
                    <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                  </button>
                  <button className="p-xs hover:bg-surface-container-high rounded transition-colors">
                    <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                  </button>
                </div>
              </div>
            </div>

            {/* RBAC Matrix */}
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
              <div className="flex justify-between items-center mb-md border-b border-outline-variant pb-sm">
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Role Permissions (RBAC)</h2>
                <button className="text-primary font-label-md text-label-md uppercase tracking-wider hover:underline cursor-pointer">Edit Matrix</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr>
                      <th className="py-sm pr-md font-label-md text-label-md text-on-surface-variant uppercase tracking-wider border-b border-outline-variant w-1/4 font-semibold">Module</th>
                      <th className="py-sm px-sm font-label-md text-label-md text-center text-on-surface-variant uppercase tracking-wider border-b border-outline-variant border-l font-semibold">Admin</th>
                      <th className="py-sm px-sm font-label-md text-label-md text-center text-on-surface-variant uppercase tracking-wider border-b border-outline-variant border-l font-semibold">Analyst</th>
                      <th className="py-sm px-sm font-label-md text-label-md text-center text-on-surface-variant uppercase tracking-wider border-b border-outline-variant border-l font-semibold">Facility Mgr</th>
                      <th className="py-sm px-sm font-label-md text-label-md text-center text-on-surface-variant uppercase tracking-wider border-b border-outline-variant border-l font-semibold">Auditor</th>
                    </tr>
                  </thead>
                  <tbody className="font-body-md text-body-md">
                    <tr className="border-b border-outline-variant">
                      <td className="py-sm pr-md text-on-surface font-medium">Intelligence & Heatmap</td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-green-600">check_circle</span></td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-green-600">check_circle</span></td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-green-600">check_circle</span></td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-green-600">check_circle</span></td>
                    </tr>
                    <tr className="border-b border-outline-variant">
                      <td className="py-sm pr-md text-on-surface font-medium">Facility Operations (Write)</td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-green-600">check_circle</span></td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-outline-variant">remove</span></td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-green-600">check_circle</span></td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-outline-variant">remove</span></td>
                    </tr>
                    <tr className="border-b border-outline-variant">
                      <td className="py-sm pr-md text-on-surface font-medium">Marketplace Trading</td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-green-600">check_circle</span></td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-outline-variant">remove</span></td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-outline-variant">remove</span></td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-outline-variant">remove</span></td>
                    </tr>
                    <tr>
                      <td className="py-sm pr-md text-on-surface font-medium">System Settings & Users</td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-green-600">check_circle</span></td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-outline-variant">remove</span></td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-outline-variant">remove</span></td>
                      <td className="py-sm px-sm text-center border-l border-outline-variant"><span className="material-symbols-outlined text-[16px] text-outline-variant">remove</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column: Security & Policies */}
          <div className="flex flex-col gap-margin animate-fade-in">
            
            {/* Security Enforcement Card */}
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
              <h2 className="font-headline-sm text-headline-sm text-on-surface mb-md font-semibold">Security Policies</h2>
              <div className="space-y-md">
                {/* 2FA */}
                <div className="flex items-start justify-between pb-md border-b border-outline-variant">
                  <div>
                    <div className="font-body-md text-body-md font-semibold text-on-surface">Require 2FA</div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant mt-xs max-w-[200px]">Enforce two-factor authentication for all users in the organization.</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      checked={org.require2FA}
                      onChange={(e) => handleUpdatePolicy('require2FA', e.target.checked)}
                      className="sr-only peer" 
                      type="checkbox" 
                    />
                    <div className="w-9 h-5 bg-surface-container-high rounded-full peer peer-focus:ring-2 peer-focus:ring-primary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
                
                {/* Session Timeout */}
                <div className="flex items-start justify-between pb-md border-b border-outline-variant">
                  <div className="flex-1">
                    <div className="font-body-md text-body-md font-semibold text-on-surface">Session Timeout</div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant mt-xs">Automatically log out inactive users.</div>
                  </div>
                  <select 
                    value={org.sessionTimeout}
                    onChange={(e) => handleUpdatePolicy('sessionTimeout', e.target.value)}
                    className="bg-surface border border-outline-variant rounded px-sm py-[2px] font-label-md text-label-md text-on-surface focus:outline-none focus:border-primary cursor-pointer font-mono"
                  >
                    <option value="15 mins">15 mins</option>
                    <option value="30 mins">30 mins</option>
                    <option value="1 Hour">1 Hour</option>
                    <option value="4 Hours">4 Hours</option>
                  </select>
                </div>

                {/* IP Allowlist */}
                <div className="flex items-start justify-between pb-md border-b border-outline-variant">
                  <div>
                    <div className="font-body-md text-body-md font-semibold text-on-surface">IP Allowlist</div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant mt-xs">Restrict access to specific IP ranges.</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      checked={org.ipAllowlist}
                      onChange={(e) => handleUpdatePolicy('ipAllowlist', e.target.checked)}
                      className="sr-only peer" 
                      type="checkbox" 
                    />
                    <div className="w-9 h-5 bg-surface-container-high rounded-full peer peer-focus:ring-2 peer-focus:ring-primary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
                
                {/* Password Policy */}
                <div className="flex items-center justify-between">
                  <div className="font-body-md text-body-md font-semibold text-on-surface">Password Policy</div>
                  <button className="text-primary font-label-md text-label-md uppercase tracking-wider hover:underline cursor-pointer font-medium">Configure</button>
                </div>
              </div>
            </div>

            {/* Organization Info Card */}
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm">
              <h2 className="font-headline-sm text-headline-sm text-on-surface mb-md font-semibold">Organization Profile</h2>
              <div className="flex items-center gap-md mb-md">
                <div className="w-16 h-16 rounded bg-surface-container border border-outline-variant flex items-center justify-center">
                  <span className="material-symbols-outlined text-[32px] text-on-surface-variant">domain</span>
                </div>
                <div>
                  <div className="font-body-lg text-body-lg font-semibold text-on-surface">{org.entityName}</div>
                  <div className="font-label-md text-label-md text-on-surface-variant font-mono uppercase tracking-wider">ORG-{org.id.substring(0,6).toUpperCase()}</div>
                </div>
              </div>
              
              <div className="space-y-sm font-body-md text-body-md">
                <div className="flex justify-between border-b border-outline-variant pb-xs">
                  <span className="text-on-surface-variant">Primary Domain</span>
                  <span className="text-on-surface font-medium font-mono">{org.primaryDomain}</span>
                </div>
                <div className="flex justify-between border-b border-outline-variant pb-xs">
                  <span className="text-on-surface-variant">Plan</span>
                  <span className="text-on-surface font-medium">{org.billingPlan}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Data Residency</span>
                  <span className="text-on-surface font-medium font-mono">{org.dataResidency}</span>
                </div>
              </div>
              <button className="w-full mt-lg px-md py-sm rounded border border-outline-variant text-on-surface hover:bg-surface-container-high transition-colors font-label-md text-label-md uppercase tracking-wider cursor-pointer shadow-sm font-medium">
                Manage Billing
              </button>
            </div>

            {/* Decorative Visual */}
            <div className="flex-1 min-h-[150px] relative rounded-xl border border-outline-variant overflow-hidden group shadow-sm">
              <div 
                className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105" 
                style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuD5ePx6fWsTWfHuPmJHUtn_iksrYYpLZ2ypL96SKSgotTPEypft0xLy_kcar7LpCZsVNfhUEQZOXXlqNxv6xlr897vnvqYHvAbe1SjCICu2yC_wzWgoTP-KM7UBJQRGsB56AlXAYDKmbAOIikWIIs1k9hM3LBFbKili3yPzL4wC_qLiaJA01jOzmsXpSh-PVXAAY3d80phP9D8HfnIAmeUoarlEygSAhQDwU-xZ2RLSMAmYr3RPZ-OOIg')" }}
              ></div>
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/80 to-transparent"></div>
              <div className="absolute bottom-md left-md right-md">
                <div className="font-label-sm text-label-sm text-on-surface uppercase tracking-widest opacity-80 mb-xs">Infrastructure Status</div>
                <div className="font-body-md text-body-md font-semibold text-on-surface flex items-center gap-sm">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  All Systems Nominal
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
