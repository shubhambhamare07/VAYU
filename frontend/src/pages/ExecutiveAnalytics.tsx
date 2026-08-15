import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';

interface Asset {
  name: string;
  location: string;
  emissions: number;
  intensity: number;
  status: 'High Risk' | 'Monitor' | 'On Track';
}

export default function ExecutiveAnalytics() {
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  useEffect(() => {
    const handleGlobalSearch = (e: Event) => {
      const query = (e as CustomEvent).detail;
      setSearchFilter(query.toLowerCase());
    };
    window.addEventListener('global-search', handleGlobalSearch);
    return () => {
      window.removeEventListener('global-search', handleGlobalSearch);
    };
  }, []);

  const initialAssets: Asset[] = [
    {
      name: 'Frankfurt Manufacturing',
      location: 'Hesse, Germany',
      emissions: 452000,
      intensity: 2.4,
      status: 'High Risk',
    },
    {
      name: 'APAC Logistics Hub',
      location: 'Singapore',
      emissions: 310500,
      intensity: 1.9,
      status: 'Monitor',
    },
    {
      name: 'NY HQ Complex',
      location: 'New York, USA',
      emissions: 852000, // wait, screen says 85,200 tCO2e
      intensity: 0.8,
      status: 'On Track',
    },
  ];

  // Adjust values slightly to match screen exactly: NY HQ Complex emissions: 85,200
  initialAssets[2].emissions = 85200;

  const filteredAssets = initialAssets.filter((asset) => {
    const matchesSearch =
      asset.name.toLowerCase().includes(searchFilter) ||
      asset.location.toLowerCase().includes(searchFilter);
    const matchesStatus = statusFilter ? asset.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: Asset['status']) => {
    switch (status) {
      case 'High Risk':
        return (
          <div className="inline-flex items-center gap-xs px-2 py-1 rounded bg-error/10 text-error border border-error/20">
            <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
            <span className="text-[10px] font-label-sm uppercase tracking-wide">High Risk</span>
          </div>
        );
      case 'Monitor':
        return (
          <div className="inline-flex items-center gap-xs px-2 py-1 rounded bg-secondary-container text-on-secondary-container border border-secondary-container">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
            <span className="text-[10px] font-label-sm uppercase tracking-wide">Monitor</span>
          </div>
        );
      case 'On Track':
        return (
          <div className="inline-flex items-center gap-xs px-2 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span className="text-[10px] font-label-sm uppercase tracking-wide">On Track</span>
          </div>
        );
    }
  };

  const handleStatusFilterCycle = () => {
    if (!statusFilter) setStatusFilter('High Risk');
    else if (statusFilter === 'High Risk') setStatusFilter('Monitor');
    else if (statusFilter === 'Monitor') setStatusFilter('On Track');
    else setStatusFilter(null);
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-full min-h-[calc(100vh-64px)] font-body-md text-on-surface bg-surface-container-lowest relative overflow-hidden">
        {/* Ambient background depth */}
        <div className="absolute inset-0 pointer-events-none opacity-50 z-0">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-bl from-primary/5 via-primary/2 to-transparent rounded-full blur-[100px] -translate-y-1/2 translate-x-1/4"></div>
        </div>

        {/* Header Area */}
        <header className="w-full px-xxl pt-xxl pb-xl border-b border-outline-variant flex flex-col md:flex-row justify-between items-start md:items-end gap-lg relative z-10 bg-surface-container-lowest/80 backdrop-blur-md">
          <div className="flex flex-col gap-sm">
            <div className="flex items-center gap-sm">
              <span className="text-label-sm font-label-sm uppercase tracking-widest text-on-surface-variant">Global Operations</span>
              <div className="w-1 h-1 rounded-full bg-outline-variant"></div>
              <span className="text-label-sm font-label-sm uppercase tracking-widest text-on-surface-variant flex items-center gap-xs">
                <span className="material-symbols-outlined text-[14px]">lock</span> Executive Confidential
              </span>
            </div>
            <h1 className="text-display-lg font-display-lg text-on-surface tracking-tight leading-none">Intelligence Dashboard</h1>
            <p className="text-body-lg font-body-lg text-on-surface-variant max-w-2xl mt-xs">
              Comprehensive analysis of carbon footprint trajectory, intensity metrics, and net-zero progression across global facilities.
            </p>
          </div>
          <div className="flex items-center gap-md">
            <div className="flex flex-col items-end">
              <span className="text-label-md font-label-md text-on-surface-variant uppercase">Last Updated</span>
              <span className="text-body-md font-body-md text-on-surface font-medium">10:42 AM UTC</span>
            </div>
            <button className="h-10 px-md flex items-center gap-sm bg-surface text-on-surface border border-outline-variant rounded hover:bg-surface-container-low transition-colors group cursor-pointer">
              <span className="material-symbols-outlined text-[18px] group-hover:-translate-y-0.5 transition-transform">
                download
              </span>
              <span className="text-label-md font-label-md">Export Report</span>
            </button>
          </div>
        </header>

        {/* Main Grid */}
        <div className="flex-1 w-full px-xxl py-xl grid grid-cols-12 gap-gutter relative z-10 auto-rows-min">
          {/* Top KPI Row */}
          <div className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-gutter">
            {/* KPI 1 */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-lg flex flex-col gap-md relative overflow-hidden group hover:border-outline transition-colors">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-8 -mt-8 pointer-events-none group-hover:bg-primary/10 transition-colors"></div>
              <div className="flex justify-between items-start">
                <span className="text-label-sm font-label-sm uppercase tracking-widest text-on-surface-variant">Total Emissions</span>
                <span className="material-symbols-outlined text-primary text-[20px]">co2</span>
              </div>
              <div>
                <div className="flex items-baseline gap-xs">
                  <span className="text-display-sm font-display-sm text-on-surface tracking-tight">4.2M</span>
                  <span className="text-body-md font-body-md text-on-surface-variant">MT CO₂e</span>
                </div>
                <div className="flex items-center gap-xs mt-sm">
                  <span className="material-symbols-outlined text-[16px] text-error">trending_down</span>
                  <span className="text-label-md font-label-md text-error">-2.4%</span>
                  <span className="text-label-md font-label-md text-on-surface-variant">vs last year</span>
                </div>
              </div>
              {/* Sparkline */}
              <div className="w-full h-12 mt-auto">
                <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 30">
                  <path
                    className="text-primary"
                    d="M0,25 Q10,20 20,22 T40,15 T60,18 T80,10 T100,12"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="2"
                  />
                  <path className="text-primary/10" d="M0,25 Q10,20 20,22 T40,15 T60,18 T80,10 T100,12 L100,30 L0,30 Z" fill="currentColor" />
                </svg>
              </div>
            </div>

            {/* KPI 2 */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-lg flex flex-col gap-md relative overflow-hidden group hover:border-outline transition-colors">
              <div className="flex justify-between items-start">
                <span className="text-label-sm font-label-sm uppercase tracking-widest text-on-surface-variant">Net Zero Progress</span>
                <span className="material-symbols-outlined text-primary text-[20px]">flag</span>
              </div>
              <div>
                <div className="flex items-baseline gap-xs">
                  <span className="text-display-sm font-display-sm text-on-surface tracking-tight">68%</span>
                  <span className="text-body-md font-body-md text-on-surface-variant">Target: 2030</span>
                </div>
                <div className="flex items-center gap-xs mt-sm">
                  <span className="material-symbols-outlined text-[16px] text-emerald-600">trending_up</span>
                  <span className="text-label-md font-label-md text-emerald-600">+5.1%</span>
                  <span className="text-label-md font-label-md text-on-surface-variant">ahead of schedule</span>
                </div>
              </div>
              <div className="w-full h-1 bg-surface-container-high rounded-full overflow-hidden mt-auto">
                <div className="h-full bg-primary w-[68%] rounded-full relative">
                  <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2s_infinite]"></div>
                </div>
              </div>
            </div>

            {/* KPI 3 */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-lg flex flex-col gap-md relative overflow-hidden group hover:border-outline transition-colors">
              <div className="flex justify-between items-start">
                <span className="text-label-sm font-label-sm uppercase tracking-widest text-on-surface-variant">Carbon Intensity</span>
                <span className="material-symbols-outlined text-primary text-[20px]">bar_chart</span>
              </div>
              <div>
                <div className="flex items-baseline gap-xs">
                  <span className="text-display-sm font-display-sm text-on-surface tracking-tight">1.8</span>
                  <span className="text-body-md font-body-md text-on-surface-variant">tCO₂e / $M rev</span>
                </div>
                <div className="flex items-center gap-xs mt-sm">
                  <span className="material-symbols-outlined text-[16px] text-emerald-600">trending_down</span>
                  <span className="text-label-md font-label-md text-emerald-600">-0.3</span>
                  <span className="text-label-md font-label-md text-on-surface-variant">vs sector avg (2.1)</span>
                </div>
              </div>
              <div className="w-full h-12 flex items-end gap-1 mt-auto">
                {/* Simple Bar Chart */}
                <div className="w-full bg-surface-container-high h-[40%] rounded-t-sm hover:bg-surface-variant transition-colors"></div>
                <div className="w-full bg-surface-container-high h-[60%] rounded-t-sm hover:bg-surface-variant transition-colors"></div>
                <div className="w-full bg-surface-container-high h-[45%] rounded-t-sm hover:bg-surface-variant transition-colors"></div>
                <div className="w-full bg-surface-container-high h-[80%] rounded-t-sm hover:bg-surface-variant transition-colors"></div>
                <div className="w-full bg-surface-container-high h-[50%] rounded-t-sm hover:bg-surface-variant transition-colors"></div>
                <div className="w-full bg-surface-container-high h-[30%] rounded-t-sm hover:bg-surface-variant transition-colors"></div>
                <div className="w-full bg-primary h-[90%] rounded-t-sm relative group cursor-pointer animate-pulse">
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    Current
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Chart Section */}
          <div className="col-span-12 xl:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-lg flex flex-col mt-lg relative">
            <div className="p-lg border-b border-outline-variant flex justify-between items-center">
              <div>
                <h2 className="text-headline-sm font-headline-sm text-on-surface">Carbon Footprint Trajectory</h2>
                <p className="text-label-md font-label-md text-on-surface-variant mt-xs">Actual vs Projected Scenarios (2020 - 2030)</p>
              </div>
              <div className="flex gap-xs bg-surface-container-low p-[2px] rounded border border-outline-variant">
                <button className="px-sm py-[4px] text-label-md font-label-md bg-surface-container-lowest text-on-surface rounded shadow-sm">
                  Monthly
                </button>
                <button className="px-sm py-[4px] text-label-md font-label-md text-on-surface-variant hover:text-on-surface transition-colors">
                  Quarterly
                </button>
                <button className="px-sm py-[4px] text-label-md font-label-md text-on-surface-variant hover:text-on-surface transition-colors">
                  Yearly
                </button>
              </div>
            </div>
            <div className="p-lg flex-1 min-h-[360px] relative">
              {/* Y Axis Labels */}
              <div className="absolute left-lg top-lg bottom-lg flex flex-col justify-between text-[10px] font-label-sm text-on-surface-variant w-8 text-right pr-sm border-r border-outline-variant/50">
                <span>5.0M</span>
                <span>4.0M</span>
                <span>3.0M</span>
                <span>2.0M</span>
                <span>1.0M</span>
                <span>0</span>
              </div>
              {/* Chart Area */}
              <div className="absolute left-[calc(var(--spacing-lg)+32px)] right-lg top-lg bottom-[calc(var(--spacing-lg)+24px)]">
                {/* Grid Lines */}
                <div className="absolute inset-0 flex flex-col justify-between">
                  <div className="w-full h-[1px] bg-outline-variant/30"></div>
                  <div className="w-full h-[1px] bg-outline-variant/30"></div>
                  <div className="w-full h-[1px] bg-outline-variant/30"></div>
                  <div className="w-full h-[1px] bg-outline-variant/30"></div>
                  <div className="w-full h-[1px] bg-outline-variant/30"></div>
                  <div className="w-full h-[1px] bg-outline-variant/30"></div>
                </div>
                {/* SVG Lines */}
                <svg className="absolute inset-0 w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 1000 300">
                  {/* Baseline */}
                  <path d="M0,50 L200,80 L400,60 L600,120 L800,100 L1000,150" fill="none" stroke="#9ca3af" strokeDasharray="4 4" strokeWidth="2" />
                  {/* Target */}
                  <path d="M0,250 L1000,250" fill="none" stroke="#10b981" strokeDasharray="6 6" strokeWidth="1.5" />
                  {/* Actual */}
                  <path
                    className="text-primary"
                    d="M0,100 C150,120 250,90 400,150 C550,210 650,180 800,220 C900,240 950,230 1000,230"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="3"
                  />
                  {/* Projected area */}
                  <path className="text-primary/10" d="M800,220 L1000,230 L1000,180 L800,220 Z" fill="currentColor" />
                  {/* Data points */}
                  <circle className="text-primary" cx="0" cy="100" fill="currentColor" r="4" />
                  <circle className="text-primary" cx="400" cy="150" fill="currentColor" r="4" />
                  <circle className="text-primary" cx="800" cy="220" fill="currentColor" r="4" />
                  <circle className="text-primary" cx="1000" cy="230" fill="#ffffff" r="4" stroke="currentColor" strokeWidth="2" />
                </svg>
              </div>
              {/* X Axis Labels */}
              <div className="absolute left-[calc(var(--spacing-lg)+32px)] right-lg bottom-lg flex justify-between text-[10px] font-label-sm text-on-surface-variant pt-sm">
                <span>2020</span>
                <span>2022</span>
                <span>2024</span>
                <span>2026</span>
                <span>2028</span>
                <span>2030</span>
              </div>
            </div>
            <div className="px-lg py-md border-t border-outline-variant bg-surface-container flex gap-lg">
              <div className="flex items-center gap-xs">
                <div className="w-3 h-[3px] bg-primary rounded-full"></div>
                <span className="text-label-sm font-label-sm text-on-surface">Actual Emissions</span>
              </div>
              <div className="flex items-center gap-xs">
                <div className="w-3 h-[3px] border-b-2 border-dashed border-gray-400"></div>
                <span className="text-label-sm font-label-sm text-on-surface-variant">Business as Usual</span>
              </div>
              <div className="flex items-center gap-xs">
                <div className="w-3 h-[3px] border-b-2 border-dashed border-emerald-500"></div>
                <span className="text-label-sm font-label-sm text-on-surface-variant">Net Zero Target</span>
              </div>
            </div>
          </div>

          {/* Sidebar / Breakdown */}
          <div className="col-span-12 xl:col-span-4 flex flex-col gap-lg mt-lg">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-lg flex flex-col">
              <div className="p-lg border-b border-outline-variant">
                <h3 className="text-headline-sm font-headline-sm text-on-surface">Emissions by Scope</h3>
              </div>
              <div className="p-lg flex flex-col gap-md">
                {/* Scope 1 */}
                <div className="group">
                  <div className="flex justify-between items-baseline mb-xs">
                    <span className="text-body-md font-body-md text-on-surface font-medium">Scope 1</span>
                    <span className="text-label-md font-label-md text-on-surface-variant">1.2M MT (28%)</span>
                  </div>
                  <div className="w-full h-1 bg-surface-container-high rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-[28%] rounded-full transition-all duration-1000 ease-out"></div>
                  </div>
                </div>
                {/* Scope 2 */}
                <div className="group">
                  <div className="flex justify-between items-baseline mb-xs">
                    <span className="text-body-md font-body-md text-on-surface font-medium">Scope 2</span>
                    <span className="text-label-md font-label-md text-on-surface-variant">0.8M MT (19%)</span>
                  </div>
                  <div className="w-full h-1 bg-surface-container-high rounded-full overflow-hidden">
                    <div className="h-full bg-secondary w-[19%] rounded-full transition-all duration-1000 ease-out"></div>
                  </div>
                </div>
                {/* Scope 3 */}
                <div className="group">
                  <div className="flex justify-between items-baseline mb-xs">
                    <span className="text-body-md font-body-md text-on-surface font-medium">Scope 3</span>
                    <span className="text-label-md font-label-md text-on-surface-variant">2.2M MT (53%)</span>
                  </div>
                  <div className="w-full h-1 bg-surface-container-high rounded-full overflow-hidden">
                    <div className="h-full bg-outline w-[53%] rounded-full transition-all duration-1000 ease-out"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Factors */}
            <div className="bg-surface-container-lowest border border-outline-variant rounded-lg flex flex-col flex-1">
              <div className="p-lg border-b border-outline-variant">
                <h3 className="text-headline-sm font-headline-sm text-on-surface">Intelligence Brief</h3>
              </div>
              <div className="p-md flex flex-col gap-2">
                <div className="p-md bg-surface border border-outline-variant rounded flex gap-md items-start">
                  <span className="material-symbols-outlined text-error mt-[2px]">warning</span>
                  <div>
                    <h4 className="text-body-md font-body-md text-on-surface font-medium">Supply Chain Volatility</h4>
                    <p className="text-body-md font-body-md text-on-surface-variant text-sm mt-1">
                      Scope 3 logistics emissions spiked 12% in Q3 due to rerouting. Requires immediate intervention.
                    </p>
                  </div>
                </div>
                <div className="p-md bg-surface border border-outline-variant rounded flex gap-md items-start">
                  <span className="material-symbols-outlined text-emerald-600 mt-[2px]">check_circle</span>
                  <div>
                    <h4 className="text-body-md font-body-md text-on-surface font-medium">Grid Decarbonization</h4>
                    <p className="text-body-md font-body-md text-on-surface-variant text-sm mt-1">
                      EU facilities reported a 5% drop in Scope 2 intensity, aligning with regional renewable shifts.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Priority Assets Table */}
          <div className="col-span-12 bg-surface-container-lowest border border-outline-variant rounded-lg mt-lg overflow-hidden">
            <div className="px-lg py-md border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
              <h3 className="text-headline-sm font-headline-sm text-on-surface">Priority Assets</h3>
              <div className="flex items-center gap-sm">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-[16px] text-on-surface-variant">
                    search
                  </span>
                  <input
                    type="text"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="h-8 pl-8 pr-3 text-label-md font-label-md bg-surface-container-lowest border border-outline-variant rounded focus:outline-none focus:border-primary transition-colors"
                    placeholder="Filter assets..."
                  />
                </div>
                <button
                  onClick={handleStatusFilterCycle}
                  className="h-8 px-md text-label-md font-label-md border border-outline-variant rounded hover:bg-surface-container transition-colors flex items-center gap-xs cursor-pointer select-none"
                >
                  <span className="material-symbols-outlined text-[16px]">filter_list</span>
                  {statusFilter ? `Status: ${statusFilter}` : 'Filter'}
                </button>
              </div>
            </div>
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-surface-container-lowest border-b border-outline-variant">
                    <th className="px-lg py-md text-label-md font-label-md text-on-surface-variant uppercase tracking-widest font-normal">
                      Asset Name
                    </th>
                    <th className="px-lg py-md text-label-md font-label-md text-on-surface-variant uppercase tracking-widest font-normal">
                      Location
                    </th>
                    <th className="px-lg py-md text-label-md font-label-md text-on-surface-variant uppercase tracking-widest font-normal">
                      Emissions (YTD)
                    </th>
                    <th className="px-lg py-md text-label-md font-label-md text-on-surface-variant uppercase tracking-widest font-normal">
                      Intensity
                    </th>
                    <th className="px-lg py-md text-label-md font-label-md text-on-surface-variant uppercase tracking-widest font-normal">
                      Status
                    </th>
                    <th className="px-lg py-md text-right text-label-md font-label-md text-on-surface-variant uppercase tracking-widest font-normal">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/50">
                  {filteredAssets.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-lg py-8 text-center text-body-md text-on-surface-variant font-mono">
                        No matching assets found.
                      </td>
                    </tr>
                  ) : (
                    filteredAssets.map((asset, idx) => (
                      <tr key={idx} className="hover:bg-surface-container-low transition-colors group">
                        <td className="px-lg py-md">
                          <div className="flex items-center gap-md">
                            <div className="w-8 h-8 rounded bg-surface border border-outline-variant flex items-center justify-center">
                              <span className="material-symbols-outlined text-[16px] text-on-surface-variant">factory</span>
                            </div>
                            <span className="text-body-md font-body-md text-on-surface font-medium">{asset.name}</span>
                          </div>
                        </td>
                        <td className="px-lg py-md text-body-md font-body-md text-on-surface-variant">{asset.location}</td>
                        <td className="px-lg py-md text-label-md font-label-md text-on-surface">
                          {asset.emissions.toLocaleString()} <span className="text-on-surface-variant">tCO₂e</span>
                        </td>
                        <td className="px-lg py-md text-label-md font-label-md text-on-surface">{asset.intensity}</td>
                        <td className="px-lg py-md">{getStatusBadge(asset.status)}</td>
                        <td className="px-lg py-md text-right">
                          <button className="text-label-md font-label-md text-primary hover:underline opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
