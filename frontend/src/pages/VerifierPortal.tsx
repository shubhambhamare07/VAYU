import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface Report {
  id: string;
  name: string;
  docId: string;
  type: string;
  date: string;
  status: string;
  content: string;
  scope1: number;
  scope2: number;
  intensity: number;
}

export default function VerifierPortal() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  
  // Auditing form state
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'comparison' | 'evidence'>('comparison');
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [digitalSig, setDigitalSig] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Mock Evidence Files
  const evidenceCsv = [
    { timestamp: '2024-09-01 10:00', scope1: 142.4, scope2: 98.2, intensity: 0.41, status: 'NOMINAL' },
    { timestamp: '2024-09-01 11:00', scope1: 144.1, scope2: 97.8, intensity: 0.42, status: 'NOMINAL' },
    { timestamp: '2024-09-01 12:00', scope1: 141.8, scope2: 98.0, intensity: 0.40, status: 'NOMINAL' },
    { timestamp: '2024-09-01 13:00', scope1: 245.2, scope2: 120.4, intensity: 0.65, status: 'ANOMALY' },
    { timestamp: '2024-09-01 14:00', scope1: 139.5, scope2: 95.1, intensity: 0.38, status: 'NOMINAL' },
  ];

  const fetchReports = async () => {
    try {
      const data = await api.get('/governance/reports');
      setReports(data);
      // Automatically select the first pending review report if none selected
      const pendingReview = data.find((r: Report) => r.status === 'REVIEW');
      if (pendingReview) {
        setSelectedReport(pendingReview);
      } else if (data.length > 0 && !selectedReport) {
        setSelectedReport(data[0]);
      }
    } catch (err) {
      console.error('Failed to load reports for verification:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleAction = async (action: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES') => {
    if (!selectedReport) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (action === 'APPROVE' && !digitalSig.trim()) {
      setErrorMsg('Digital signature is required to sign off on-chain approval');
      return;
    }

    if ((action === 'REJECT' || action === 'REQUEST_CHANGES') && !inspectionNotes.trim()) {
      setErrorMsg('Inspection comments/notes are required to reject or request changes on this audit');
      return;
    }

    setSubmitting(true);
    try {
      // Approve sets status to FINAL, Reject/Request changes sets back to DRAFT
      const newStatus = action === 'APPROVE' ? 'FINAL' : 'DRAFT';
      
      // Update report status passing the status in the body
      await api.post(`/governance/reports/${selectedReport.id}/verify`, { status: newStatus });
      
      setSuccessMsg(`Document audit resolved successfully. Outcome: ${action === 'APPROVE' ? 'VERIFIED' : 'REVIEW REQUIRED'}`);
      setDigitalSig('');
      setInspectionNotes('');
      fetchReports();
    } catch (err: any) {
      setErrorMsg(err.message || 'Audit action dispatch failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-[calc(100vh-64px)] overflow-hidden bg-background">
        
        {/* Workspace Toolbar */}
        <div className="px-xl py-lg bg-surface border-b border-outline-variant flex justify-between items-center shrink-0">
          <div>
            <div className="text-label-sm font-label-sm text-primary mb-xs tracking-widest uppercase font-mono">Registry Verifier Portal</div>
            <h1 className="text-headline-lg font-headline-lg text-on-surface font-semibold">Verification & Audit Workspace</h1>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden w-full">
          
          {/* Left Column: Submissions List */}
          <div className="w-80 border-r border-outline-variant bg-surface flex flex-col shrink-0">
            <div className="p-md border-b border-outline-variant bg-surface-container-low">
              <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest block">Audit Submissions</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-sm space-y-sm">
              {loading ? (
                <div className="py-xl text-center font-mono text-body-md text-on-surface-variant animate-pulse">Syncing review log...</div>
              ) : reports.map((r) => (
                <div
                  key={r.id}
                  onClick={() => { setSelectedReport(r); setSuccessMsg(null); setErrorMsg(null); }}
                  className={`p-md border rounded transition-all cursor-pointer flex flex-col gap-xs ${
                    selectedReport?.id === r.id 
                      ? 'border-primary bg-primary/5 shadow-sm' 
                      : 'border-outline-variant bg-surface hover:bg-surface-container-low'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">{r.docId}</span>
                    <span className={`px-sm py-[2px] rounded text-[10px] uppercase font-bold tracking-wider ${
                      r.status === 'FINAL' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : r.status === 'REVIEW' 
                        ? 'bg-amber-100 text-amber-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {r.status === 'FINAL' ? 'VERIFIED' : r.status === 'REVIEW' ? 'UNDER REVIEW' : 'REVIEW REQUIRED'}
                    </span>
                  </div>
                  <h4 className="font-body-md text-body-md font-semibold text-on-surface truncate">{r.name}</h4>
                  <span className="text-[11px] font-mono text-on-surface-variant">Date: {new Date(r.date).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Center Workspace Area */}
          {selectedReport ? (
            <div className="flex-1 flex flex-col overflow-hidden relative">
              {/* Workspace Navigation Tabs */}
              <div className="h-12 border-b border-outline-variant bg-surface-container-low flex items-center justify-between px-lg shrink-0">
                <div className="flex items-center gap-md">
                  <button
                    onClick={() => setActiveWorkspaceTab('comparison')}
                    className={`font-label-md text-label-md px-md py-xs rounded cursor-pointer transition-colors ${
                      activeWorkspaceTab === 'comparison' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Side-by-Side Comparison
                  </button>
                  <button
                    onClick={() => setActiveWorkspaceTab('evidence')}
                    className={`font-label-md text-label-md px-md py-xs rounded cursor-pointer transition-colors ${
                      activeWorkspaceTab === 'evidence' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Evidence Viewer (Telemetry)
                  </button>
                </div>

                <div className="flex items-center gap-sm">
                  <span className="text-label-sm font-label-sm text-on-surface-variant">Active: {selectedReport.name}</span>
                </div>
              </div>

              {/* Workspace Scroll Content */}
              <div className="flex-1 overflow-y-auto p-lg pb-[120px]">
                {successMsg && (
                  <div className="p-md mb-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-label-sm rounded uppercase tracking-wider">
                    {successMsg}
                  </div>
                )}
                {errorMsg && (
                  <div className="p-md mb-md bg-red-50 border border-red-200 text-error text-label-sm rounded uppercase tracking-wider">
                    {errorMsg}
                  </div>
                )}

                {activeWorkspaceTab === 'comparison' ? (
                  // Side-by-Side Comparison view
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-lg h-full items-stretch">
                    
                    {/* Left Pane: Submitted Draft */}
                    <div className="border border-outline-variant bg-surface-container-lowest p-lg rounded flex flex-col">
                      <div className="border-b border-outline-variant pb-xs mb-md flex justify-between items-center">
                        <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest font-mono">Submission Draft</span>
                        <span className="px-sm py-[2px] bg-error-container text-on-error-container text-[10px] rounded uppercase font-bold tracking-wider">Active Audit</span>
                      </div>
                      
                      <div className="flex-1 space-y-md font-body-md text-body-md text-on-surface-variant">
                        <h3 className="text-headline-sm font-headline-sm text-on-surface font-semibold mb-sm">{selectedReport.name}</h3>
                        <p className="leading-relaxed">
                          This report details the carbon emission metrics for the operational quarter ending September 30, 2024. Despite increased production loads at the primary manufacturing hubs, overall Scope 1 and 2 emissions observed a net decrease of 4.2% relative to Q2. This reduction is primarily attributed to the successful integration of the Phase II kinetic recapture systems at the Alpha plant.
                        </p>
                        
                        <div className="p-sm bg-surface-container rounded border border-outline-variant/50 space-y-xs font-mono text-[12px]">
                          <div>Scope 1: {selectedReport.scope1.toLocaleString()} tCO2</div>
                          <div>Scope 2: {selectedReport.scope2.toLocaleString()} tCO2</div>
                          <div>Intensity: {selectedReport.intensity.toFixed(2)} tCO2/MWh</div>
                        </div>
                      </div>
                    </div>

                    {/* Right Pane: Baseline Standard Reference */}
                    <div className="border border-outline-variant bg-surface-container-lowest p-lg rounded flex flex-col">
                      <div className="border-b border-outline-variant pb-xs mb-md flex justify-between items-center">
                        <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest font-mono">Baseline limit Reference</span>
                        <span className="px-sm py-[2px] bg-surface-container-high text-on-surface text-[10px] rounded uppercase font-bold tracking-wider">Registry Limit</span>
                      </div>
                      
                      <div className="flex-1 space-y-md font-body-md text-body-md text-on-surface-variant opacity-90">
                        <h3 className="text-headline-sm font-headline-sm text-on-surface font-semibold mb-sm">Standard Registry Template 2024</h3>
                        <p className="leading-relaxed">
                          For primary manufacturing industries, carbon intensity parameters must fall below the standard limits:
                        </p>
                        
                        <div className="p-sm bg-surface-container rounded border border-outline-variant/50 space-y-xs font-mono text-[12px] border-l-4 border-emerald-500">
                          <div>Max Scope 1 Threshold: 15,000.0 tCO2</div>
                          <div>Max Scope 2 Threshold: 10,000.0 tCO2</div>
                          <div>Target Intensity Threshold: 0.45 tCO2/MWh</div>
                        </div>
                      </div>
                    </div>

                  </div>
                ) : (
                  // Evidence Viewer tab
                  <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm flex flex-col">
                    <div className="p-md border-b border-outline-variant bg-surface flex justify-between items-center">
                      <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest font-semibold flex items-center gap-xs">
                        <span className="material-symbols-outlined text-[18px]">data_object</span> Q3_Telemetry_Export.csv
                      </span>
                    </div>

                    <table className="w-full text-left border-collapse">
                      <thead className="bg-surface-container border-b border-outline-variant">
                        <tr className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                          <th className="py-sm px-md">Timestamp</th>
                          <th className="py-sm px-md">Scope 1 (t)</th>
                          <th className="py-sm px-md">Scope 2 (t)</th>
                          <th className="py-sm px-md">Intensity</th>
                          <th className="py-sm px-md text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="font-body-md text-body-md text-on-surface font-mono">
                        {evidenceCsv.map((row, i) => (
                          <tr key={i} className="border-b border-outline-variant/50 hover:bg-surface-container-low transition-colors">
                            <td className="py-md px-md">{row.timestamp}</td>
                            <td className="py-md px-md">{row.scope1}</td>
                            <td className="py-md px-md">{row.scope2}</td>
                            <td className="py-md px-md">{row.intensity}</td>
                            <td className="py-md px-md text-right">
                              <span className={`px-sm py-[2px] rounded text-[10px] font-bold ${
                                row.status === 'NOMINAL' ? 'bg-emerald-100 text-emerald-800' : 'bg-error-container text-on-error-container'
                              }`}>
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Bottom Actions Execution Panel */}
              <div className="absolute bottom-0 left-0 right-0 bg-surface-container border-t border-outline-variant p-md flex flex-col md:flex-row justify-between items-center gap-md z-20">
                <div className="flex items-center gap-md w-full md:w-auto">
                  <input 
                    value={digitalSig}
                    onChange={(e) => setDigitalSig(e.target.value)}
                    type="password"
                    placeholder="Enter Security Verifier Signature Key"
                    className="bg-surface border border-outline-variant rounded-lg px-md py-sm font-body-md text-on-surface focus:outline-none focus:border-primary w-full md:w-64"
                  />
                  <button 
                    disabled={submitting || selectedReport.status !== 'REVIEW'}
                    onClick={() => handleAction('APPROVE')}
                    className="px-lg py-sm bg-primary text-on-primary hover:bg-tertiary transition-colors rounded-lg font-label-md text-label-md uppercase tracking-wider cursor-pointer whitespace-nowrap disabled:opacity-50"
                  >
                    Sign & Approve
                  </button>
                </div>

                <div className="flex gap-sm w-full md:w-auto">
                  <button 
                    disabled={submitting || selectedReport.status !== 'REVIEW'}
                    onClick={() => handleAction('REQUEST_CHANGES')}
                    className="px-md py-sm border border-outline-variant text-on-surface hover:bg-surface-container transition-colors rounded-lg font-label-md text-label-md uppercase tracking-wider cursor-pointer flex-1 md:flex-initial"
                  >
                    Request Changes
                  </button>
                  <button 
                    disabled={submitting || selectedReport.status !== 'REVIEW'}
                    onClick={() => handleAction('REJECT')}
                    className="px-md py-sm border border-error text-error hover:bg-error-container/20 transition-colors rounded-lg font-label-md text-label-md uppercase tracking-wider cursor-pointer flex-1 md:flex-initial"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center font-mono text-body-md text-on-surface-variant">
              No audit logs pending review.
            </div>
          )}

          {/* Right Sidebar: Timeline & Inspection Notes */}
          <div className="w-80 border-l border-outline-variant bg-surface flex flex-col shrink-0 overflow-y-auto p-md gap-lg">
            <div>
              <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-md">Audit Trail Timeline</h3>
              <div className="relative pl-sm border-l border-outline-variant ml-sm space-y-md py-xs font-body-md text-body-md text-on-surface-variant text-[13px]">
                <div className="relative">
                  <span className="absolute -left-[13px] top-0 w-2 h-2 rounded-full bg-primary"></span>
                  <div>Draft Initiated</div>
                  <div className="text-[11px] font-mono">By VK - Oct 12</div>
                </div>
                <div className="relative">
                  <span className="absolute -left-[13px] top-0 w-2 h-2 rounded-full bg-primary"></span>
                  <div>Submitted to Registry</div>
                  <div className="text-[11px] font-mono">By VK - Oct 12</div>
                </div>
                <div className="relative">
                  <span className="absolute -left-[13px] top-0 w-2 h-2 rounded-full bg-[#EF4444] animate-pulse"></span>
                  <div className="text-primary font-semibold">Under Verifier Review</div>
                  <div className="text-[11px] font-mono">Current phase</div>
                </div>
              </div>
            </div>

            <div className="border-t border-outline-variant pt-lg flex-1 flex flex-col gap-xs">
              <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-xs">Inspection Notes</h3>
              <textarea 
                value={inspectionNotes}
                onChange={(e) => setInspectionNotes(e.target.value)}
                placeholder="Write verifier inspection notes and guidelines..."
                className="flex-1 w-full bg-surface-container border border-outline-variant rounded-lg p-sm font-body-md text-on-surface focus:outline-none focus:border-primary resize-none h-48"
              />
            </div>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
