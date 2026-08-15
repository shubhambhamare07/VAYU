import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface LedgerItem {
  id: string;
  title: string;
  txnId: string;
  category: string;
  status: string;
  createdAt: string;
}

interface Metrics {
  nationalCarbonIndex: number;
  spotPrice: number;
  activeNodes: number;
  totalNodes: number;
  avgIntensity: number;
  progressPercent: number;
}

export default function MissionControl() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [ledger, setLedger] = useState<LedgerItem[]>([]);
  const [searchFilter, setSearchFilter] = useState('');

  const fetchDashboardData = async () => {
    try {
      const metricsData = await api.get('/dashboard/metrics');
      const ledgerData = await api.get('/dashboard/ledger');
      setMetrics(metricsData);
      setLedger(ledgerData);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Hook up global search event listener
    const handleGlobalSearch = (e: Event) => {
      const query = (e as CustomEvent).detail;
      setSearchFilter(query.toLowerCase());
    };
    window.addEventListener('global-search', handleGlobalSearch);

    // Refresh metrics occasionally to show dynamic tick changes
    const interval = setInterval(async () => {
      try {
        const metricsData = await api.get('/dashboard/metrics');
        setMetrics(metricsData);
      } catch (err) {
        // fail silently on ticks
      }
    }, 5000);

    return () => {
      window.removeEventListener('global-search', handleGlobalSearch);
      clearInterval(interval);
    };
  }, []);

  const getLedgerDotColor = (status: string) => {
    switch (status) {
      case 'SUCCESS': return 'bg-secondary';
      case 'ERROR': return 'bg-error';
      case 'WARNING': return 'bg-amber-500';
      default: return 'bg-outline-variant';
    }
  };

  const timeAgo = (dateStr: string) => {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h ago`;
    return `${Math.floor(diffHrs / 24)}d ago`;
  };

  // Filter ledger based on search query
  const filteredLedger = ledger.filter(item => 
    item.title.toLowerCase().includes(searchFilter) || 
    item.txnId.toLowerCase().includes(searchFilter) ||
    item.category.toLowerCase().includes(searchFilter)
  );

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-full relative" id="mission-control-dashboard">
        <div className="relative z-10 w-full p-lg lg:p-margin mx-auto max-w-7xl flex flex-col gap-margin">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-md">
            <div>
              <div className="flex items-center gap-xs mb-xs">
                <div className="w-1.5 h-1.5 rounded-full bg-error animate-pulse"></div>
                <span className="font-label-md text-label-md text-error tracking-widest uppercase">Live System Active</span>
              </div>
              <h1 className="font-display-lg text-display-lg text-on-background tracking-tight">Mission Control</h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant mt-xs max-w-2xl">
                Real-time planetary carbon intelligence and national ledger oversight.
              </p>
            </div>
            <div className="flex items-center gap-sm">
              <button className="bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors px-md py-sm rounded-lg flex items-center gap-xs border border-outline-variant group cursor-pointer">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant group-hover:text-primary transition-colors">
                  download
                </span>
                <span className="font-label-md text-label-md tracking-wider">Export Report</span>
              </button>
              <button 
                onClick={() => navigate('/dashboard/facilities/setup')}
                className="bg-primary text-on-primary hover:bg-tertiary-container transition-colors px-lg py-sm rounded-lg flex items-center gap-xs border border-primary shadow-sm hover:shadow-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">add_circle</span>
                <span className="font-label-md text-label-md tracking-wider">Issue Credits</span>
              </button>
            </div>
          </div>

          {/* Top Grid: KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-md">
            {/* Card 1: NCI */}
            <div className="bg-surface-container-lowest rounded-xl p-lg border border-outline-variant flex flex-col justify-between h-40 hover:bg-surface-container-low transition-colors relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-xl group-hover:bg-primary/10 transition-colors"></div>
              <div className="flex justify-between items-start relative z-10">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">National Carbon Index</span>
                <span className="material-symbols-outlined text-primary text-[20px]">public</span>
              </div>
              <div className="relative z-10">
                <div className="flex items-baseline gap-sm">
                  <span className="font-display-sm text-display-sm text-on-background">
                    {metrics ? metrics.nationalCarbonIndex.toLocaleString() : '4,821.5'}
                  </span>
                  <span className="font-label-md text-label-md text-on-surface-variant">MT CO2e</span>
                </div>
                <div className="flex items-center gap-xs mt-xs text-error">
                  <span className="material-symbols-outlined text-[16px]">trending_up</span>
                  <span className="font-label-sm text-label-sm">+2.4% vs last month</span>
                </div>
              </div>
            </div>

            {/* Card 2: Market Price */}
            <div className="bg-surface-container-lowest rounded-xl p-lg border border-outline-variant flex flex-col justify-between h-40 hover:bg-surface-container-low transition-colors relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-32 h-32 bg-secondary/5 rounded-full -mr-16 -mt-16 blur-xl group-hover:bg-secondary/10 transition-colors"></div>
              <div className="flex justify-between items-start relative z-10">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">Global Spot Price</span>
                <span className="material-symbols-outlined text-secondary text-[20px]">currency_exchange</span>
              </div>
              <div className="relative z-10">
                <div className="flex items-baseline gap-sm">
                  <span className="font-display-sm text-display-sm text-on-background">
                    ${metrics ? metrics.spotPrice.toFixed(2) : '84.20'}
                  </span>
                  <span className="font-label-md text-label-md text-on-surface-variant">/ Ton</span>
                </div>
                <div className="flex items-center gap-xs mt-xs text-green-600">
                  <span className="material-symbols-outlined text-[16px]">trending_down</span>
                  <span className="font-label-sm text-label-sm">-1.2% vs last month</span>
                </div>
              </div>
            </div>

            {/* Card 3: Active Facilities */}
            <div className="bg-surface-container-lowest rounded-xl p-lg border border-outline-variant flex flex-col justify-between h-40 hover:bg-surface-container-low transition-colors relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-32 h-32 bg-tertiary-container/5 rounded-full -mr-16 -mt-16 blur-xl group-hover:bg-tertiary-container/10 transition-colors"></div>
              <div className="flex justify-between items-start relative z-10">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">Active Facilities</span>
                <span className="material-symbols-outlined text-tertiary-container text-[20px]">factory</span>
              </div>
              <div className="relative z-10">
                <div className="flex items-baseline gap-sm">
                  <span className="font-display-sm text-display-sm text-on-background">
                    {metrics ? metrics.activeNodes : '3'}
                  </span>
                  <span className="font-label-md text-label-md text-on-surface-variant">
                    / {metrics ? metrics.totalNodes : '3'} Online
                  </span>
                </div>
                <div className="flex items-center gap-xs mt-xs text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px]">sync</span>
                  <span className="font-label-sm text-label-sm">Active synchronization</span>
                </div>
              </div>
            </div>

            {/* Card 4: Net Zero Progress */}
            <div className="bg-surface-container-lowest rounded-xl p-lg border border-outline-variant flex flex-col justify-between h-40 hover:bg-surface-container-low transition-colors relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-xl group-hover:bg-primary/10 transition-colors"></div>
              <div className="flex justify-between items-start relative z-10">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">2030 Target Progress</span>
                <span className="material-symbols-outlined text-primary text-[20px]">flag</span>
              </div>
              <div className="relative z-10">
                <div className="flex items-baseline gap-sm mb-sm">
                  <span className="font-display-sm text-display-sm text-on-background">42%</span>
                </div>
                {/* Minimal Progress Bar */}
                <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[42%] rounded-full"></div>
                </div>
                <div className="flex justify-between mt-xs">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">Current</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">100%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Split */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-md">
            {/* Left Column: Trend Chart & Quick Actions */}
            <div className="xl:col-span-2 flex flex-col gap-md">
              {/* Trend Chart Area */}
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden flex flex-col h-[400px]">
                <div className="p-lg border-b border-outline-variant flex justify-between items-center bg-surface/50">
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-on-background">Emissions vs Offsets Trend</h2>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-xs">Trailing 12 Months aggregated data</p>
                  </div>
                  <div className="flex bg-surface-container-low p-1 rounded-md border border-outline-variant">
                    <button className="px-3 py-1 text-label-sm font-label-sm text-on-surface-variant hover:text-on-background transition-colors rounded">1M</button>
                    <button className="px-3 py-1 text-label-sm font-label-sm bg-surface-container-lowest text-on-background shadow-sm border border-outline-variant rounded">YTD</button>
                    <button className="px-3 py-1 text-label-sm font-label-sm text-on-surface-variant hover:text-on-background transition-colors rounded">1Y</button>
                    <button className="px-3 py-1 text-label-sm font-label-sm text-on-surface-variant hover:text-on-background transition-colors rounded">ALL</button>
                  </div>
                </div>
                <div className="flex-1 p-lg relative flex items-end">
                  <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 1000 300">
                    {/* Grid lines */}
                    <line className="text-outline-variant/30" stroke="currentColor" strokeWidth="0.5" x1="0" x2="1000" y1="50" y2="50" />
                    <line className="text-outline-variant/30" stroke="currentColor" strokeWidth="0.5" x1="0" x2="1000" y1="150" y2="150" />
                    <line className="text-outline-variant/30" stroke="currentColor" strokeWidth="0.5" x1="0" x2="1000" y1="250" y2="250" />
                    {/* Data Line 1 (Emissions) - Primary */}
                    <path className="text-primary" d="M0,280 Q100,270 200,240 T400,200 T600,180 T800,120 T1000,80" fill="none" stroke="currentColor" strokeWidth="2" />
                    {/* Data Line 2 (Offsets) - Secondary */}
                    <path className="text-secondary" d="M0,290 Q100,285 200,280 T400,260 T600,240 T800,210 T1000,180" fill="none" stroke="currentColor" strokeDasharray="4 4" strokeWidth="2" />
                    {/* Data Line 3 (Net) - Tertiary */}
                    <path className="text-tertiary-container opacity-50" d="M0,295 L1000,295" fill="none" stroke="currentColor" strokeWidth="1" />
                  </svg>
                  {/* Chart Legend */}
                  <div className="absolute bottom-lg right-lg flex gap-sm bg-surface-container-lowest/90 backdrop-blur-sm p-sm rounded border border-outline-variant shadow-sm">
                    <div className="flex items-center gap-xs">
                      <div className="w-3 h-0.5 bg-primary"></div>
                      <span className="font-label-sm text-label-sm text-on-surface">Emissions</span>
                    </div>
                    <div className="flex items-center gap-xs">
                      <div className="w-3 h-0.5 bg-secondary border-b border-dashed border-secondary"></div>
                      <span className="font-label-sm text-label-sm text-on-surface">Offsets</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-md">
                <Link to="/dashboard/trading" className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col items-center justify-center gap-sm hover:bg-primary hover:text-on-primary transition-all group h-32 shadow-sm hover:shadow-md">
                  <span className="material-symbols-outlined text-[32px] text-primary group-hover:text-on-primary transition-colors">account_balance</span>
                  <span className="font-label-md text-label-md text-center">Trade Market</span>
                </Link>
                <Link to="/dashboard/audit-log" className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col items-center justify-center gap-sm hover:bg-primary hover:text-on-primary transition-all group h-32 shadow-sm hover:shadow-md">
                  <span className="material-symbols-outlined text-[32px] text-primary group-hover:text-on-primary transition-colors">history</span>
                  <span className="font-label-md text-label-md text-center">Audit Logs</span>
                </Link>
                <Link to="/dashboard/simulation" className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col items-center justify-center gap-sm hover:bg-primary hover:text-on-primary transition-all group h-32 shadow-sm hover:shadow-md">
                  <span className="material-symbols-outlined text-[32px] text-primary group-hover:text-on-primary transition-colors">science</span>
                  <span className="font-label-md text-label-md text-center">Run Simulation</span>
                </Link>
                <Link to="/dashboard/ai-copilot" className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col items-center justify-center gap-sm hover:bg-primary hover:text-on-primary transition-all group h-32 shadow-sm hover:shadow-md">
                  <span className="material-symbols-outlined text-[32px] text-primary group-hover:text-on-primary transition-colors">smart_toy</span>
                  <span className="font-label-md text-label-md text-center">AI Copilot</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Live Map & Activity Feed */}
            <div className="flex flex-col gap-md">
              {/* Live Monitoring Map */}
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden flex flex-col h-[300px] relative group">
                <div className="absolute inset-0 z-0 bg-surface-variant flex items-center justify-center">
                  <div
                    className="w-full h-full bg-cover bg-center opacity-80 mix-blend-multiply"
                    style={{
                      backgroundImage:
                        "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDg0e2w4ohLBZA2O_2cWYQCZEH3By20WTvuvZ6tWItUi6Z-SiJ1JGcQymDNN1HjavJ8qkZovlBXpzUPFI9ohy_IlvUfOg5aakMgXH8CTamYYrMuoJBS8DdOkgivMNVJtzITr5cGMm-J7TyNaanMu1MegU3d3oDjEULb80w_j74SzY5A1Fx8lspeGcyc-e1QudsWnS4uRpXpSLgwq7dFH0M2B37eld2mJwD-atxAp3999nj7vgiKZN2z9Q')",
                    }}
                  ></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-surface-container-lowest/20 animate-fade"></div>
                </div>
                <div className="relative z-10 p-md flex justify-between items-start">
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-background drop-shadow-md">Live Topology</h3>
                    <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest drop-shadow-md mt-xs">
                      Global Node Status
                    </p>
                  </div>
                  <button className="w-8 h-8 rounded bg-surface-container-lowest/80 backdrop-blur-sm border border-outline-variant flex items-center justify-center hover:bg-surface-container-lowest transition-colors cursor-pointer">
                    <span className="material-symbols-outlined text-[18px]">fullscreen</span>
                  </button>
                </div>
                {/* Pulsing Map Nodes */}
                <div className="absolute top-1/3 left-1/4 w-3 h-3 bg-error rounded-full shadow-[0_0_10px_rgba(186,26,26,0.8)] animate-pulse z-10"></div>
                <div className="absolute top-1/2 left-2/3 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)] z-10"></div>
                <div className="absolute bottom-1/3 right-1/4 w-2.5 h-2.5 bg-primary rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)] z-10"></div>
                <div className="mt-auto relative z-10 p-md">
                  <div className="bg-surface-container-lowest/90 backdrop-blur-md rounded border border-outline-variant p-sm flex items-center justify-between">
                    <span className="font-label-md text-label-md text-on-surface">Critical Event: Region 4</span>
                    <Link to="/dashboard/heatmap" className="font-label-sm text-label-sm text-primary uppercase tracking-wider hover:underline">
                      Inspect
                    </Link>
                  </div>
                </div>
              </div>

              {/* Recent Activity Ledger */}
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant flex-1 flex flex-col overflow-hidden min-h-[250px]">
                <div className="p-md border-b border-outline-variant flex justify-between items-center bg-surface/50">
                  <h3 className="font-headline-sm text-headline-sm text-on-background">System Ledger</h3>
                  <Link to="/dashboard/audit-log" className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors text-[20px]">
                    open_in_new
                  </Link>
                </div>
                <div className="p-0 overflow-y-auto flex-1">
                  {filteredLedger.length === 0 ? (
                    <div className="p-lg text-center text-body-md text-on-surface-variant font-mono">No matching records</div>
                  ) : (
                    filteredLedger.map((item) => (
                      <div
                        key={item.id}
                        className="px-md py-sm border-b border-outline-variant flex gap-sm items-start hover:bg-surface-container-low transition-colors cursor-pointer"
                      >
                        <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${getLedgerDotColor(item.status)}`}></div>
                        <div className="flex-1 min-w-0">
                          <p className="font-body-md text-body-md text-on-background truncate">{item.title}</p>
                          <p className="font-label-sm text-label-sm text-on-surface-variant mt-[2px] font-mono">{item.txnId}</p>
                        </div>
                        <span className="font-label-sm text-label-sm text-on-surface-variant text-right shrink-0">
                          {timeAgo(item.createdAt)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
