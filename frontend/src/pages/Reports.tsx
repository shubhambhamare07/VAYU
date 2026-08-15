import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface Report {
  id: string;
  name: string;
  docId: string;
  type: string;
  date: string;
  status: string;
}

export default function Reports() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ALL' | 'REGULATORY' | 'AUDIT PACKS' | 'INTERNAL'>('ALL');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reportName, setReportName] = useState('');
  const [reportType, setReportType] = useState('Internal');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = async () => {
    try {
      const data = await api.get('/governance/reports');
      setReports(data);
    } catch (err) {
      console.error('Failed to load reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportName.trim()) {
      setError('Document name is required');
      return;
    }
    setError(null);
    setCreating(true);

    try {
      const randomPart = Math.floor(100 + Math.random() * 900).toString();
      const docId = `${reportType.substring(0, 3).toUpperCase()}-2024-${randomPart}`;
      
      const newReport = await api.post('/governance/reports', {
        name: reportName.trim(),
        docId,
        type: reportType,
        status: 'DRAFT',
        content: `### ${reportName}
Generated compliance report for Indian Carbon Credit Trading Scheme (CCTS). Ready for audit logs verification.`
      });

      setIsModalOpen(false);
      setReportName('');
      fetchReports();
      navigate(`/dashboard/reports/${newReport.id}`);
    } catch (err: any) {
      setError(err.message || 'Report creation failed');
    } finally {
      setCreating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case 'DRAFT':
        return <span className="px-sm py-xs border border-outline-variant font-label-sm text-label-sm text-on-surface rounded bg-surface">DRAFT</span>;
      case 'REVIEW':
        return <span className="px-sm py-xs border border-error-container font-label-sm text-label-sm text-on-error-container rounded bg-error-container/20">REVIEW</span>;
      case 'FINAL':
        return <span className="px-sm py-xs border border-outline-variant font-label-sm text-label-sm text-on-surface rounded bg-surface">FINAL</span>;
      default:
        return <span className="px-sm py-xs border border-outline-variant font-label-sm text-label-sm text-on-surface rounded bg-surface">{status}</span>;
    }
  };

  const getDocumentIcon = (type: string) => {
    return type.toLowerCase() === 'regulatory' ? 'policy' : type.toLowerCase() === 'audit pack' ? 'inventory_2' : 'description';
  };

  const filteredReports = reports.filter(r => {
    if (activeTab === 'ALL') return true;
    return r.type.toUpperCase() === activeTab;
  });

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full p-margin gap-margin">
        <div className="flex items-center justify-between mb-lg">
          <div>
            <h1 className="font-display-sm text-display-sm text-on-surface">Reports & Filings</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-sm">Manage compliance documents, regulatory filings, and audit packs.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-on-primary font-label-md text-label-md px-lg py-md rounded hover:bg-surface-tint transition-colors flex items-center gap-sm cursor-pointer shadow-sm"
          >
            <span className="material-symbols-outlined">add</span>
            CREATE NEW REPORT
          </button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg mb-xl">
          <div className="bg-surface-container-lowest border border-outline-variant p-lg flex items-start justify-between rounded shadow-sm">
            <div>
              <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest block mb-sm">Pending Review</span>
              <span className="font-display-lg text-display-lg text-on-surface font-semibold">12</span>
            </div>
            <div className="w-12 h-12 rounded-full bg-error-container flex items-center justify-center text-on-error-container">
              <span className="material-symbols-outlined">pending_actions</span>
            </div>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant p-lg flex items-start justify-between rounded shadow-sm">
            <div>
              <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest block mb-sm">Filings Due (30d)</span>
              <span className="font-display-lg text-display-lg text-on-surface font-semibold">3</span>
            </div>
            <div className="w-12 h-12 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container">
              <span className="material-symbols-outlined">event_note</span>
            </div>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant p-lg flex items-start justify-between rounded shadow-sm">
            <div>
              <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest block mb-sm">Approved (YTD)</span>
              <span className="font-display-lg text-display-lg text-on-surface font-semibold">148</span>
            </div>
            <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed">
              <span className="material-symbols-outlined">task_alt</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-margin">
          {/* Main List Area */}
          <div className="lg:col-span-2 flex flex-col gap-lg">
            {/* Filters */}
            <div className="flex items-center gap-md border-b border-outline-variant pb-md">
              {(['ALL', 'REGULATORY', 'AUDIT PACKS', 'INTERNAL'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`font-label-md text-label-md px-md py-xs rounded transition-colors cursor-pointer border ${
                    activeTab === tab 
                      ? 'text-on-surface bg-surface-container border-outline-variant' 
                      : 'text-on-surface-variant hover:text-on-surface border-transparent'
                  }`}
                >
                  {tab === 'ALL' ? 'ALL REPORTS' : tab}
                </button>
              ))}
            </div>

            {/* List */}
            <div className="flex flex-col border border-outline-variant bg-surface-container-lowest rounded overflow-hidden shadow-sm">
              {/* Header */}
              <div className="grid grid-cols-12 gap-md p-md bg-surface border-b border-outline-variant font-label-md text-label-md text-on-surface-variant uppercase tracking-wider font-semibold">
                <div className="col-span-5">Document Name</div>
                <div className="col-span-3">Type</div>
                <div className="col-span-2">Date</div>
                <div className="col-span-2 text-right">Status</div>
              </div>
              
              {loading ? (
                <div className="py-xxl text-center font-mono text-body-md text-on-surface-variant animate-pulse">
                  Syncing compliance reports list...
                </div>
              ) : filteredReports.map((report) => (
                <div 
                  key={report.id} 
                  onClick={() => navigate(`/dashboard/reports/${report.id}`)}
                  className="grid grid-cols-12 gap-md p-md items-center border-b border-outline-variant hover:bg-surface-container-low transition-colors cursor-pointer group"
                >
                  <div className="col-span-5 flex items-center gap-md min-w-0">
                    <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors flex-shrink-0">
                      {getDocumentIcon(report.type)}
                    </span>
                    <div className="truncate">
                      <div className="font-headline-sm text-headline-sm text-on-surface truncate font-medium">{report.name}</div>
                      <div className="font-body-md text-body-md text-on-surface-variant font-mono">ID: {report.docId}</div>
                    </div>
                  </div>
                  <div className="col-span-3 font-body-md text-body-md text-on-surface-variant">{report.type}</div>
                  <div className="col-span-2 font-label-md text-label-md text-on-surface-variant font-mono">
                    {new Date(report.date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                  </div>
                  <div className="col-span-2 flex justify-end">
                    {getStatusBadge(report.status)}
                  </div>
                </div>
              ))}
              {filteredReports.length === 0 && !loading && (
                <div className="py-xl text-center text-on-surface-variant font-mono text-body-md">
                  No compliance logs matching selected classification.
                </div>
              )}
            </div>
            <div className="flex justify-center mt-sm">
              <button className="font-label-md text-label-md text-on-surface-variant hover:text-on-surface flex items-center gap-xs transition-colors cursor-pointer">
                LOAD MORE <span className="material-symbols-outlined text-[16px]">expand_more</span>
              </button>
            </div>
          </div>

          {/* Sidebar Actions */}
          <div className="flex flex-col gap-lg">
            <div className="bg-surface-container-lowest border border-outline-variant p-lg rounded shadow-sm">
              <h3 className="font-headline-sm text-headline-sm text-on-surface mb-md font-semibold">Quick Actions</h3>
              <div className="flex flex-col gap-sm">
                <button className="flex items-center justify-between w-full p-md border border-outline-variant hover:bg-surface-container-low transition-colors text-left group rounded cursor-pointer">
                  <span className="font-body-md text-body-md text-on-surface group-hover:text-primary transition-colors">Generate EU ETS Template</span>
                  <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors text-[18px]">arrow_forward</span>
                </button>
                <button className="flex items-center justify-between w-full p-md border border-outline-variant hover:bg-surface-container-low transition-colors text-left group rounded cursor-pointer">
                  <span className="font-body-md text-body-md text-on-surface group-hover:text-primary transition-colors">Compile Audit Evidence</span>
                  <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors text-[18px]">arrow_forward</span>
                </button>
                <button className="flex items-center justify-between w-full p-md border border-outline-variant hover:bg-surface-container-low transition-colors text-left group rounded cursor-pointer">
                  <span className="font-body-md text-body-md text-on-surface group-hover:text-primary transition-colors">Export All (CSV)</span>
                  <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors text-[18px]">download</span>
                </button>
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant relative overflow-hidden h-64 flex flex-col justify-end p-lg rounded shadow-sm">
              <div 
                className="absolute inset-0 z-0 bg-cover bg-center" 
                style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAssiOAHCkLBQeatz-YR1HErQatgfPEyQgWb2vSfiml6KV_xZSd1CAYV1mw6ySKVmJ2VEgqYmDT8_LnzfoQnt1fmkSSpWVhGnR7Fprk82nlKQJAfQI1PwrFP05DzEa77jKoaAsmHwPdL1TM6XJ4gPaEmf-k1iq9wQTdidDnaD7xza14SVFKD9HqaheJK2tDMmCsvX0gZmAp7uZhOfSuW_lnshcdmqY-YT0e7pYGLWBnVGqRSEo8yxFqXg')" }}
              ></div>
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/80 to-transparent z-10"></div>
              <div className="relative z-20">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest block mb-xs">Next Deadline</span>
                <h4 className="font-headline-lg text-headline-lg text-on-surface mb-xs font-semibold">EPA GHG Reporting</h4>
                <p className="font-body-md text-body-md text-on-surface-variant mb-md">Due in 14 days. 80% complete.</p>
                <div className="w-full h-1 bg-surface-variant mb-xs rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-4/5 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Report Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-inverse-surface/20 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-surface-container-lowest border border-outline-variant w-full max-w-md p-lg rounded-lg shadow-lg z-10">
            <div className="flex justify-between items-center mb-md pb-xs border-b border-outline-variant">
              <h3 className="text-headline-sm font-headline-sm text-on-surface font-medium">Create New Report</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateReport} className="space-y-md">
              {error && (
                <div className="p-sm bg-red-50 border border-red-200 text-error text-label-sm rounded uppercase tracking-wider">
                  {error}
                </div>
              )}
              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Document Name</label>
                <input 
                  type="text" 
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  placeholder="e.g. Q4 Emissions Audit"
                  className="bg-surface border border-outline-variant rounded px-sm py-sm font-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Document Type</label>
                <select 
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="bg-surface border border-outline-variant rounded px-sm py-sm font-body-md text-on-surface focus:outline-none focus:border-primary cursor-pointer"
                >
                  <option value="Internal">Internal</option>
                  <option value="Regulatory">Regulatory</option>
                  <option value="Audit Pack">Audit Pack</option>
                </select>
              </div>
              <button 
                type="submit"
                disabled={creating}
                className="w-full py-md bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider hover:bg-tertiary-container transition-colors rounded cursor-pointer disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Initialize Document'}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
