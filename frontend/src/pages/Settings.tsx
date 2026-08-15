import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';

interface ApiKey {
  id: string;
  name: string;
  keyPreview: string;
  createdAt: string;
}

interface AuditLog {
  id: string;
  title: string;
  txnId: string;
  category: string;
  status: string;
  createdAt: string;
}

export default function Settings() {
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'profile' | 'api-keys' | 'integrations' | 'audit-logs'>('profile');
  
  // API Keys state
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [newKeyName, setNewKeyName] = useState('');
  const [generating, setGenerating] = useState(false);
  
  // Audit Logs state
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);

  // Profile Form state
  const [fullName, setFullName] = useState(user?.name || 'V. Khanna');
  const [emailAddress, setEmailAddress] = useState(user?.email || 'v.khanna@vayu.co');

  const fetchKeys = async () => {
    try {
      const data = await api.get('/settings/keys');
      setKeys(data);
    } catch (err) {
      console.error('Failed to load keys:', err);
    }
  };

  const fetchLogs = async () => {
    setLoadingLogs(true);
    try {
      const data = await api.get('/dashboard');
      setLogs(data.ledger || []);
    } catch (err) {
      console.error('Failed to load logs:', err);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'api-keys') {
      fetchKeys();
    } else if (activeTab === 'audit-logs') {
      fetchLogs();
    }
  }, [activeTab]);

  const handleGenerateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    setGenerating(true);
    try {
      await api.post('/settings/keys', { name: newKeyName.trim() });
      setNewKeyName('');
      fetchKeys();
    } catch (err) {
      console.error('Failed to generate key:', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleRevokeKey = async (id: string) => {
    try {
      await api.delete(`/settings/keys/${id}`);
      fetchKeys();
    } catch (err) {
      console.error('Failed to revoke key:', err);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-full pb-xxl">
        
        {/* Header */}
        <div className="px-xl pt-xl pb-lg flex flex-col gap-xs border-b border-outline-variant bg-surface">
          <h1 className="font-display-sm text-display-sm text-on-surface font-semibold">Settings</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">Configure your VAYU experience, manage integrations, and review system audit logs.</p>
        </div>

        <div className="flex flex-1 flex-col lg:flex-row w-full max-w-[1600px] mx-auto px-lg lg:px-xl py-xl gap-xl">
          
          {/* Settings Sidebar Navigation */}
          <aside className="w-full lg:w-64 flex-shrink-0">
            <nav className="flex flex-col gap-sm" id="settings-nav">
              {(['profile', 'api-keys', 'integrations', 'audit-logs'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`w-full flex items-center gap-md px-md py-sm rounded-lg text-left transition-colors font-body-md cursor-pointer border border-transparent ${
                    activeTab === tab 
                      ? 'bg-surface-container-high text-on-surface font-semibold' 
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {tab === 'profile' ? 'person' : tab === 'api-keys' ? 'key' : tab === 'integrations' ? 'integration_instructions' : 'history'}
                  </span>
                  <span className="capitalize">{tab.replace('-', ' ')}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col max-w-4xl">
            
            {/* Profile Section */}
            {activeTab === 'profile' && (
              <section className="settings-section flex flex-col gap-xl">
                <div className="flex flex-col gap-sm border-b border-outline-variant pb-md">
                  <h2 className="font-headline-lg text-headline-lg text-on-surface font-medium">Profile</h2>
                  <p className="font-body-md text-body-md text-on-surface-variant">Update your personal information and preferences.</p>
                </div>

                <div className="flex flex-col gap-lg bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm">
                  <div className="flex items-center gap-lg">
                    <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center relative group cursor-pointer overflow-hidden shadow-sm">
                      <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-20 transition-opacity z-10"></div>
                      <span className="material-symbols-outlined text-on-primary text-[40px] group-hover:hidden">person</span>
                      <span className="material-symbols-outlined text-on-primary text-[32px] hidden group-hover:block z-20">photo_camera</span>
                    </div>
                    <div className="flex flex-col gap-xs">
                      <h3 className="font-headline-sm text-headline-sm text-on-surface font-medium">{fullName}</h3>
                      <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest font-mono">ADMINISTRATOR</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                    <div className="flex flex-col gap-xs">
                      <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Full Name</label>
                      <input 
                        type="text" 
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm font-body-md text-on-surface focus:outline-none focus:border-primary transition-colors" 
                      />
                    </div>
                    <div className="flex flex-col gap-xs">
                      <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Email Address</label>
                      <input 
                        type="email" 
                        value={emailAddress}
                        onChange={(e) => setEmailAddress(e.target.value)}
                        className="bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm font-body-md text-on-surface focus:outline-none focus:border-primary transition-colors font-mono" 
                      />
                    </div>
                    <div className="flex flex-col gap-xs">
                      <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Role</label>
                      <input className="bg-surface-container-lowest border border-outline-variant opacity-60 rounded-lg px-md py-sm font-body-md text-on-surface-variant cursor-not-allowed font-mono" disabled type="text" value={user?.role || 'Administrator'} />
                    </div>
                    <div className="flex flex-col gap-xs">
                      <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Timezone</label>
                      <select className="bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm font-body-md text-on-surface focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer">
                        <option>UTC (Coordinated Universal Time)</option>
                        <option>EST (Eastern Standard Time)</option>
                        <option selected>IST (Indian Standard Time)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end pt-md">
                    <button className="bg-primary text-on-primary font-label-md text-label-md uppercase tracking-widest px-lg py-sm rounded-lg hover:bg-tertiary transition-colors cursor-pointer shadow-sm">
                      Save Changes
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* API Keys Section */}
            {activeTab === 'api-keys' && (
              <section className="settings-section flex flex-col gap-xl">
                <div className="flex flex-col gap-sm border-b border-outline-variant pb-md">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline-lg text-headline-lg text-on-surface font-medium">API Keys</h2>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant">Manage API keys for accessing VAYU data programmatically.</p>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg shadow-sm mb-md">
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-md font-medium">Generate New API Key</h3>
                  <form onSubmit={handleGenerateKey} className="flex gap-md">
                    <input 
                      type="text" 
                      placeholder="e.g. Scraper Server"
                      value={newKeyName}
                      onChange={(e) => setNewKeyName(e.target.value)}
                      className="flex-1 bg-surface-container-low border border-outline-variant rounded px-md py-xs font-body-md text-on-surface focus:outline-none focus:border-primary"
                    />
                    <button 
                      type="submit"
                      disabled={generating}
                      className="bg-primary text-on-primary px-lg py-xs rounded font-label-md text-label-md uppercase tracking-wider hover:bg-tertiary transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {generating ? 'Generating...' : 'Generate'}
                    </button>
                  </form>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden flex flex-col shadow-sm">
                  {/* Table Header */}
                  <div className="grid grid-cols-12 gap-md p-md bg-surface border-b border-outline-variant font-label-md text-label-md text-on-surface-variant uppercase tracking-widest font-semibold">
                    <div className="col-span-3">Name</div>
                    <div className="col-span-5">Key Preview</div>
                    <div className="col-span-2">Created</div>
                    <div className="col-span-2 text-right">Actions</div>
                  </div>
                  {/* Table Rows */}
                  {keys.map((k) => (
                    <div key={k.id} className="grid grid-cols-12 gap-md p-md border-b border-outline-variant items-center hover:bg-surface-container-low transition-colors">
                      <div className="col-span-3 font-body-md text-on-surface font-semibold">{k.name}</div>
                      <div className="col-span-5 font-label-sm text-label-sm text-on-surface-variant font-mono flex items-center gap-sm">
                        {k.keyPreview}
                      </div>
                      <div className="col-span-2 font-body-md text-on-surface-variant font-mono">
                        {new Date(k.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                      </div>
                      <div className="col-span-2 text-right">
                        <button 
                          onClick={() => handleRevokeKey(k.id)}
                          className="text-error hover:bg-error-container/20 p-xs rounded transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[20px]">delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                  {keys.length === 0 && (
                    <div className="py-xl text-center text-on-surface-variant font-mono text-body-md">
                      No programmatic credentials generated.
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Integrations Section */}
            {activeTab === 'integrations' && (
              <section className="settings-section flex flex-col gap-xl">
                <div className="flex flex-col gap-sm border-b border-outline-variant pb-md">
                  <h2 className="font-headline-lg text-headline-lg text-on-surface font-medium">Integrations</h2>
                  <p className="font-body-md text-body-md text-on-surface-variant">Connect VAYU to your existing toolchain.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                  {/* AWS S3 */}
                  <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg flex flex-col gap-md shadow-sm">
                    <div className="flex justify-between items-start">
                      <div className="w-12 h-12 bg-surface-container rounded-lg flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary text-[24px]">cloud_sync</span>
                      </div>
                      <div className="px-sm py-xs bg-secondary-container text-on-secondary-container rounded-full text-label-sm font-label-sm uppercase tracking-widest border border-outline-variant font-semibold">Connected</div>
                    </div>
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">AWS S3 Data Lake</h3>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-xs">Sync daily telemetry backups to external storage.</p>
                    </div>
                    <div className="mt-auto pt-md border-t border-outline-variant flex justify-between items-center">
                      <span className="font-label-md text-label-md text-on-surface-variant">Last sync: 2h ago</span>
                      <button className="font-label-md text-label-md text-primary uppercase tracking-widest hover:underline cursor-pointer font-medium">Configure</button>
                    </div>
                  </div>
                  {/* Salesforce */}
                  <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg flex flex-col gap-md opacity-70 hover:opacity-100 transition-opacity shadow-sm">
                    <div className="flex justify-between items-start">
                      <div className="w-12 h-12 bg-surface-container rounded-lg flex items-center justify-center">
                        <span className="material-symbols-outlined text-on-surface-variant text-[24px]">api</span>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Salesforce CRM</h3>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-xs">Push automated carbon reports to client records.</p>
                    </div>
                    <div className="mt-auto pt-md border-t border-outline-variant flex justify-end items-center">
                      <button className="border border-outline-variant text-on-surface font-label-md text-label-md uppercase tracking-widest px-md py-sm rounded-lg hover:bg-surface-container-low transition-colors cursor-pointer font-medium shadow-sm">Connect</button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Audit Logs Section */}
            {activeTab === 'audit-logs' && (
              <section className="settings-section flex flex-col gap-xl">
                <div className="flex flex-col gap-sm border-b border-outline-variant pb-md">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline-lg text-headline-lg text-on-surface font-medium">Audit Logs</h2>
                    <button className="border border-outline-variant text-on-surface font-label-md text-label-md uppercase tracking-widest px-md py-sm rounded-lg hover:bg-surface-container-low transition-colors flex items-center gap-xs cursor-pointer font-medium shadow-sm">
                      <span className="material-symbols-outlined text-[18px]">download</span> Export CSV
                    </button>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant">System-wide security and activity logging.</p>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden flex flex-col shadow-sm">
                  {/* Table Header */}
                  <div className="grid grid-cols-12 gap-md p-md bg-surface border-b border-outline-variant font-label-md text-label-md text-on-surface-variant uppercase tracking-widest font-semibold">
                    <div className="col-span-3">Timestamp</div>
                    <div className="col-span-2">User</div>
                    <div className="col-span-2">Event</div>
                    <div className="col-span-5">Details</div>
                  </div>
                  {/* Rows */}
                  {loadingLogs ? (
                    <div className="py-xl text-center font-mono text-body-md text-on-surface-variant">Syncing audit logs...</div>
                  ) : logs.map((log) => (
                    <div key={log.id} className="grid grid-cols-12 gap-md p-md border-b border-outline-variant hover:bg-surface-container-low transition-colors text-body-md items-center">
                      <div className="col-span-3 text-on-surface-variant font-mono text-sm">
                        {new Date(log.createdAt).toLocaleString()}
                      </div>
                      <div className="col-span-2 text-on-surface font-semibold">V. Khanna</div>
                      <div className="col-span-2">
                        <span className={`px-xs py-[2px] rounded text-xs font-semibold ${
                          log.status === 'SUCCESS' ? 'bg-primary-fixed text-on-primary-fixed-variant' : 'bg-error-container text-on-error-container'
                        }`}>
                          {log.category}
                        </span>
                      </div>
                      <div className="col-span-5 text-on-surface-variant truncate font-mono text-sm">{log.title}</div>
                    </div>
                  ))}
                  {logs.length === 0 && !loadingLogs && (
                    <div className="py-xl text-center text-on-surface-variant font-mono text-body-md">No system logs registered.</div>
                  )}
                </div>
              </section>
            )}

          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
