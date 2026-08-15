import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';
import { jsPDF } from 'jspdf';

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

export default function ReportPreview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchReport = async () => {
    try {
      const data = await api.get(`/governance/reports/${id}`);
      setReport(data);
    } catch (err) {
      console.error('Failed to load report:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  const handleVerifyReport = async () => {
    if (!report) return;
    setSubmitting(true);
    setSuccessMsg(null);
    try {
      const res = await api.post(`/governance/reports/${report.id}/verify`, {});
      setSuccessMsg(res.message);
      fetchReport();
    } catch (err: any) {
      console.error('Failed to submit verification:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportPDF = () => {
    if (!report) return;
    const doc = new jsPDF();
    
    // Add VAYU title header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("VAYU Carbon Intelligence Operating System", 14, 20);
    
    doc.setFontSize(16);
    doc.text("Carbon Intelligence Report", 14, 30);
    
    doc.setDrawColor(200, 200, 200);
    doc.line(14, 35, 196, 35);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Document Name: ${report.name}`, 14, 45);
    doc.text(`Document Reference: ${report.docId}`, 14, 52);
    doc.text(`Status: ${report.status === 'FINAL' ? 'VERIFIED' : report.status === 'REVIEW' ? 'UNDER REVIEW' : 'REVIEW REQUIRED'}`, 14, 59);
    doc.text(`Generated Date: ${new Date(report.date).toLocaleDateString()}`, 14, 66);
    doc.text(`Audit Timestamp: ${new Date().toISOString()}`, 14, 73);
    
    doc.setFont("helvetica", "bold");
    doc.text("Organization Details", 14, 85);
    doc.line(14, 88, 196, 88);
    doc.setFont("helvetica", "normal");
    doc.text("Organization Name: Carbon Intelligence Registry India (CIRI)", 14, 95);
    doc.text("Industry: Primary Metals & Manufacturing", 14, 102);
    
    doc.setFont("helvetica", "bold");
    doc.text("Emissions and Abatement Summary", 14, 115);
    doc.line(14, 118, 196, 118);
    doc.setFont("helvetica", "normal");
    doc.text(`Scope 1 (Direct Emissions): ${report.scope1.toLocaleString()} tCO2e`, 14, 125);
    doc.text(`Scope 2 (Indirect Emissions): ${report.scope2.toLocaleString()} tCO2e`, 14, 132);
    doc.text(`Scope 3 (Supply Chain): ${(report.scope1 * 0.15).toFixed(1)} tCO2e (Simulated)`, 14, 139);
    doc.text(`Carbon Intensity Ratio: ${report.intensity.toFixed(2)} tCO2e / MWh`, 14, 146);
    
    doc.setFont("helvetica", "bold");
    doc.text("Compliance & Verification Status", 14, 158);
    doc.line(14, 161, 196, 161);
    doc.setFont("helvetica", "normal");
    doc.text(`Status: ${report.status === 'FINAL' ? 'VERIFIED' : report.status === 'REVIEW' ? 'UNDER REVIEW' : 'REVIEW REQUIRED'}`, 14, 168);
    doc.text("Assigned Verifier: Ministry of Environment (MoEFCC)", 14, 175);
    
    // Add text contents from report.content
    doc.setFont("helvetica", "bold");
    doc.text("Report Text Content", 14, 187);
    doc.line(14, 190, 196, 190);
    doc.setFont("helvetica", "normal");
    
    const splitText = doc.splitTextToSize(report.content || "", 180);
    doc.text(splitText, 14, 197);
    
    doc.save(`VAYU_Carbon_Report_${report.docId}.pdf`);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-background">
          <div className="flex flex-col items-center gap-md">
            <span className="material-symbols-outlined animate-spin text-[32px] text-primary">progress_activity</span>
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Syncing Document...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!report) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-margin">
          <div className="bg-surface-container border border-outline-variant p-lg max-w-md text-center rounded-xl shadow-sm">
            <span className="material-symbols-outlined text-[48px] text-error mb-md">warning</span>
            <h2 className="font-headline-sm text-headline-sm text-on-background mb-xs">Document Missing</h2>
            <button onClick={() => navigate('/dashboard/reports')} className="bg-primary text-on-primary px-lg py-sm rounded font-label-md text-label-md uppercase cursor-pointer mt-md">
              Back to Filings
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-[calc(100vh-64px)] overflow-hidden bg-background">
        <div className="flex flex-1 overflow-hidden">
          
          {/* Main Content Area */}
          <div className="flex-1 flex flex-col relative overflow-hidden">
            {/* Toolbar */}
            <div className="h-16 border-b border-outline-variant bg-surface-container-low flex items-center justify-between px-lg shrink-0">
              <div className="flex items-center gap-md min-w-0">
                <button onClick={() => navigate('/dashboard/reports')} className="p-xs hover:bg-surface-container transition-colors rounded cursor-pointer">
                  <span className="material-symbols-outlined text-on-surface-variant text-[20px]">arrow_back</span>
                </button>
                <div className="h-4 w-[1px] bg-outline-variant"></div>
                <div className="truncate">
                  <div className="font-headline-sm text-headline-sm text-on-surface truncate font-semibold">{report.name}</div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant mt-xs tracking-widest uppercase font-mono">
                    {report.status} • Last edited 12m ago
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-sm flex-shrink-0">
                <button 
                  onClick={handleExportPDF}
                  className="flex items-center gap-xs px-md py-sm border border-outline-variant rounded hover:bg-surface-container transition-colors font-label-md text-label-md text-on-surface cursor-pointer shadow-sm"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  Export PDF
                </button>
                
                {report.status !== 'FINAL' && (
                  <button 
                    disabled={submitting || report.status === 'REVIEW'}
                    onClick={handleVerifyReport}
                    className="flex items-center gap-xs px-md py-sm bg-primary text-on-primary rounded hover:bg-primary/90 transition-colors font-label-md text-label-md cursor-pointer disabled:opacity-50 shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[16px]">verified</span>
                    {report.status === 'REVIEW' ? 'Pending Review' : submitting ? 'Submitting...' : 'Submit for Verification'}
                  </button>
                )}
              </div>
            </div>

            {/* Document Scroll Area */}
            <div className="flex-1 overflow-y-auto px-margin py-margin pb-[120px]">
              {successMsg && (
                <div className="max-w-[800px] mx-auto p-md mb-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-label-sm rounded uppercase tracking-wider">
                  {successMsg}
                </div>
              )}
              
              <div className="max-w-[800px] mx-auto bg-surface-container-lowest border border-outline-variant rounded p-xl lg:p-[64px] min-h-full shadow-[0px_4px_24px_rgba(0,0,0,0.02)]">
                {/* Document Header */}
                <div className="mb-xxl border-b border-outline-variant pb-xl">
                  <div className="font-label-md text-label-md text-on-surface-variant uppercase tracking-[0.1em] mb-md font-semibold">Carbon Intelligence Report</div>
                  <h1 className="font-display-sm text-display-sm text-on-surface mb-md font-semibold">{report.name} - Auditing Statement</h1>
                  <div className="grid grid-cols-2 gap-lg mt-xl">
                    <div>
                      <div className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-xs tracking-widest">Prepared By</div>
                      <div className="font-body-md text-body-md text-on-surface flex items-center gap-sm">
                        <div className="w-6 h-6 bg-primary text-on-primary flex items-center justify-center rounded-full font-label-sm text-label-sm">VK</div>
                        Vikram Khanna, Head of Audit
                      </div>
                    </div>
                    <div>
                      <div className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-xs tracking-widest">Date</div>
                      <div className="font-body-md text-body-md text-on-surface font-mono">
                        {new Date(report.date).toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Document Content */}
                <div className="space-y-xl">
                  <section>
                    <h2 className="font-headline-lg text-headline-lg text-on-surface mb-md font-semibold">1. Executive Summary</h2>
                    <p className="font-body-lg text-body-lg text-on-surface-variant leading-[1.7] mb-md">
                      This report details the carbon emission metrics for the operational quarter ending September 30, 2024. Despite increased production loads at the primary manufacturing hubs, overall Scope 1 and 2 emissions observed a net decrease of 4.2% relative to Q2. This reduction is primarily attributed to the successful integration of the Phase II kinetic recapture systems at the Alpha plant.
                    </p>
                  </section>

                  {/* Live Data Block */}
                  <section className="border border-outline-variant rounded p-lg bg-surface-container-low relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-xs bg-surface-container-high border-b border-l border-outline-variant rounded-bl-lg rounded-tr flex items-center gap-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest font-semibold">Live Integration</span>
                    </div>
                    <h3 className="font-label-md text-label-md text-on-surface uppercase tracking-widest mb-lg font-semibold">Aggregate Metrics Snapshot</h3>
                    <div className="grid grid-cols-3 gap-md">
                      <div>
                        <div className="font-label-sm text-label-sm text-on-surface-variant mb-xs">SCOPE 1 (tCO2e)</div>
                        <div className="font-headline-sm text-headline-sm text-on-surface font-label-md font-mono">{report.scope1.toLocaleString()}</div>
                        <div className="font-label-sm text-label-sm text-emerald-600 flex items-center gap-xs mt-xs">
                          <span className="material-symbols-outlined text-[12px]">trending_down</span> -2.1%
                        </div>
                      </div>
                      <div className="border-l border-outline-variant pl-md">
                        <div className="font-label-sm text-label-sm text-on-surface-variant mb-xs">SCOPE 2 (tCO2e)</div>
                        <div className="font-headline-sm text-headline-sm text-on-surface font-label-md font-mono">{report.scope2.toLocaleString()}</div>
                        <div className="font-label-sm text-label-sm text-emerald-600 flex items-center gap-xs mt-xs">
                          <span className="material-symbols-outlined text-[12px]">trending_down</span> -6.8%
                        </div>
                      </div>
                      <div className="border-l border-outline-variant pl-md">
                        <div className="font-label-sm text-label-sm text-on-surface-variant mb-xs">CARBON INTENSITY</div>
                        <div className="font-headline-sm text-headline-sm text-on-surface font-label-md font-mono">{report.intensity.toFixed(2)}</div>
                        <div className="font-label-sm text-label-sm text-on-surface-variant mt-xs">tCO2e / MWh</div>
                      </div>
                    </div>
                  </section>

                  <section>
                    <h2 className="font-headline-lg text-headline-lg text-on-surface mb-md font-semibold">2. Sector Variance Analysis</h2>
                    <p className="font-body-lg text-body-lg text-on-surface-variant leading-[1.7] mb-lg">
                      Variances across sectors highlight the differential impact of newly commissioned infrastructure. The most significant deviation from baseline projections occurred in Sector 4, where unexpected thermal inefficiencies necessitated supplementary power draws from non-renewable grid sources.
                    </p>

                    {/* Chart Placeholder SVG */}
                    <div className="w-full h-64 border border-outline-variant rounded flex items-center justify-center bg-surface-container-lowest relative">
                      <div className="absolute top-sm right-sm flex gap-xs">
                        <span className="px-xs py-[2px] bg-surface-container-high rounded font-label-sm text-label-sm text-on-surface-variant">Q2 Baseline</span>
                        <span className="px-xs py-[2px] bg-primary/10 rounded font-label-sm text-label-sm text-primary">Q3 Actual</span>
                      </div>
                      <svg className="w-full h-full p-md text-outline-variant" preserveAspectRatio="none" viewBox="0 0 400 150">
                        <line stroke="currentColor" strokeDasharray="2 2" strokeWidth="0.5" x1="0" x2="400" y1="25" y2="25"></line>
                        <line stroke="currentColor" strokeDasharray="2 2" strokeWidth="0.5" x1="0" x2="400" y1="75" y2="75"></line>
                        <line stroke="currentColor" strokeDasharray="2 2" strokeWidth="0.5" x1="0" x2="400" y1="125" y2="125"></line>
                        <polyline fill="none" points="0,80 100,70 200,90 300,50 400,60" stroke="currentColor" strokeWidth="1.5"></polyline>
                        <polyline className="stroke-primary" fill="none" points="0,100 100,60 200,40 300,80 400,30" strokeWidth="2"></polyline>
                      </svg>
                    </div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant text-center mt-sm italic">Figure 1: Sectoral Emissions Variance (Baseline vs Actual)</div>
                  </section>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-72 border-l border-outline-variant bg-surface-container-low hidden lg:flex flex-col shrink-0 overflow-y-auto">
            {/* Structure */}
            <div className="p-lg border-b border-outline-variant">
              <h3 className="font-label-md text-label-md text-on-surface uppercase tracking-widest mb-md font-semibold">Document Structure</h3>
              <nav className="space-y-sm">
                <a className="flex items-center gap-sm text-body-md font-body-md text-primary group" href="#summary">
                  <div className="w-1 h-1 bg-primary rounded-full"></div>
                  1. Executive Summary
                </a>
                <a className="flex items-center gap-sm text-body-md font-body-md text-on-surface-variant hover:text-on-surface transition-colors pl-lg" href="#findings">
                  1.1 Key Findings
                </a>
                <a className="flex items-center gap-sm text-body-md font-body-md text-on-surface-variant hover:text-on-surface transition-colors" href="#variance">
                  <div className="w-1 h-1 bg-transparent group-hover:bg-outline-variant rounded-full transition-colors"></div>
                  2. Sector Variance
                </a>
                <a className="flex items-center gap-sm text-body-md font-body-md text-on-surface-variant hover:text-on-surface transition-colors" href="#remediation">
                  <div className="w-1 h-1 bg-transparent group-hover:bg-outline-variant rounded-full transition-colors"></div>
                  3. Remediation Plan
                </a>
                <a className="flex items-center gap-sm text-body-md font-body-md text-on-surface-variant hover:text-on-surface transition-colors" href="#appendices">
                  <div className="w-1 h-1 bg-transparent group-hover:bg-outline-variant rounded-full transition-colors"></div>
                  4. Appendices
                </a>
              </nav>
            </div>

            {/* Assets & Data Blocks */}
            <div className="p-lg flex-1">
              <h3 className="font-label-md text-label-md text-on-surface uppercase tracking-widest mb-md font-semibold">Linked Assets</h3>
              <div className="space-y-md">
                <div className="border border-outline-variant rounded p-sm bg-surface-container-lowest hover:border-primary/50 cursor-pointer transition-colors group">
                  <div className="flex items-start justify-between mb-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary">data_object</span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant font-mono">Sync: Active</span>
                  </div>
                  <div className="font-label-md text-label-md text-on-surface truncate font-semibold">Q3_Telemetry_Export.csv</div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant mt-xs">Source: Facility Alpha</div>
                </div>

                <div className="border border-outline-variant rounded p-sm bg-surface-container-lowest hover:border-primary/50 cursor-pointer transition-colors group">
                  <div className="flex items-start justify-between mb-sm">
                    <span className="material-symbols-outlined text-[18px] text-secondary">image</span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">Static</span>
                  </div>
                  <div className="font-label-md text-label-md text-on-surface truncate font-semibold">Thermal_Scan_Sep.png</div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant mt-xs">Uploaded: Oct 12</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
