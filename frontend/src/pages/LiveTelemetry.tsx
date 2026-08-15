import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';

interface SensorNode {
  id: string;
  nodeId: string;
  location: string;
  status: 'OK' | 'DEGRADED' | 'OFFLINE';
  latency: string;
  signal: string;
}

export default function LiveTelemetry() {
  const [timeRange, setTimeRange] = useState<'1H' | '4H' | '24H'>('1H');
  const [searchFilter, setSearchFilter] = useState('');
  const [isPaused, setIsPaused] = useState(false);

  // Live Telemetry states
  const [co2, setCo2] = useState(428.4);
  const [sox, setSox] = useState(15.2);
  const [nox, setNox] = useState(24.8);
  const [temp, setTemp] = useState(1650);
  const [press, setPress] = useState(2.4);
  const [variance, setVariance] = useState(12.1);
  const [history, setHistory] = useState<number[]>([300, 290, 310, 285, 295, 260, 275, 250, 265, 240, 255]);
  
  const initialNodes: SensorNode[] = [
    { id: '1', nodeId: 'SN-01A', location: 'Zone 1 Alpha', status: 'OK', latency: '12ms', signal: '-45dBm' },
    { id: '2', nodeId: 'SN-02B', location: 'Zone 2 Beta', status: 'DEGRADED', latency: '145ms', signal: '-78dBm' },
    { id: '3', nodeId: 'SN-03C', location: 'Zone 3 Gamma', status: 'OK', latency: '8ms', signal: '-42dBm' },
    { id: '4', nodeId: 'SN-04D', location: 'Zone 4 Delta', status: 'OFFLINE', latency: '--', signal: '--' }
  ];

  const [nodes, setNodes] = useState<SensorNode[]>(initialNodes);

  // Search filter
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

  // Simulated live updates
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setCo2(c => {
        const delta = (Math.random() - 0.5) * 8;
        const newCo2 = Math.min(500, Math.max(350, parseFloat((c + delta).toFixed(1))));
        setVariance(parseFloat(((newCo2 - 380) / 380 * 100).toFixed(1)));
        return newCo2;
      });

      setSox(s => Math.min(30, Math.max(5, parseFloat((s + (Math.random() - 0.5) * 0.8).toFixed(2)))));
      setNox(n => Math.min(50, Math.max(10, parseFloat((n + (Math.random() - 0.5) * 1.2).toFixed(2)))));
      setTemp(t => Math.min(1800, Math.max(1500, Math.round(t + (Math.random() - 0.5) * 10))));
      setPress(p => Math.min(3.5, Math.max(1.5, parseFloat((p + (Math.random() - 0.5) * 0.05).toFixed(2)))));

      // Shift line chart points
      setHistory(h => {
        // Map co2 (350-500) to Y-coordinates (approx 100-350, lower Y means higher value in SVG coordinates)
        const nextVal = Math.round(350 - ((co2 - 350) / 150) * 200);
        return [...h.slice(1), Math.min(380, Math.max(30, nextVal))];
      });

      // Fluctuate node latencies
      setNodes(prev => prev.map(n => {
        if (n.status === 'OK') {
          const lat = Math.round(6 + Math.random() * 12);
          return { ...n, latency: `${lat}ms` };
        }
        if (n.status === 'DEGRADED') {
          const lat = Math.round(120 + Math.random() * 60);
          return { ...n, latency: `${lat}ms` };
        }
        return n;
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, [isPaused, co2]);

  const filteredNodes = nodes.filter(n =>
    n.nodeId.toLowerCase().includes(searchFilter) ||
    n.location.toLowerCase().includes(searchFilter)
  );

  const getStatusBadge = (status: 'OK' | 'DEGRADED' | 'OFFLINE') => {
    if (status === 'OK') {
      return (
        <div className="flex items-center gap-xs text-emerald-600">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-label-sm text-label-sm">OK</span>
        </div>
      );
    } else if (status === 'DEGRADED') {
      return (
        <div className="flex items-center gap-xs text-amber-600">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
          <span className="font-label-sm text-label-sm">DEGRADED</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center gap-xs text-error">
          <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
          <span className="font-label-sm text-label-sm">OFFLINE</span>
        </div>
      );
    }
  };

  const handleExportCSV = () => {
    const headers = ['Metric', 'Current Value', 'Unit', 'Status'];
    const rows = [
      ['CO2 Flux', co2.toString(), 'kg/s', 'Normal'],
      ['SOx Level', sox.toString(), 'ppm', 'Normal'],
      ['NOx Level', nox.toString(), 'ppm', 'Normal'],
      ['Boiler Temp', temp.toString(), '°C', 'Normal'],
      ['Stack Pressure', press.toString(), 'bar', 'Normal'],
      ['Zone 1 Alpha Sensor', 'OK', 'SN-01A', 'OK'],
      ['Zone 2 Beta Sensor', 'DEGRADED', 'SN-02B', 'Degraded'],
      ['Zone 3 Gamma Sensor', 'OK', 'SN-03C', 'OK'],
      ['Zone 4 Delta Sensor', 'OFFLINE', 'SN-04D', 'Offline'],
    ];
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `VAYU_Telemetry_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Construct chart path d-attribute dynamically
  const chartPath = history.map((val, idx) => `${idx === 0 ? 'M' : 'L'}${idx * 100},${val}`).join(' ');

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-full min-h-[calc(100vh-64px)] p-lg gap-lg">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md border-b border-outline-variant pb-md">
          <div>
            <h1 className="font-display-sm text-display-sm text-on-surface">Live Telemetry</h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-xs">Real-time aggregate emissions flux and sensor array health.</p>
          </div>
          <div className="flex items-center gap-sm">
            <button 
              onClick={() => setIsPaused(!isPaused)} 
              className={`px-md py-sm border border-outline-variant rounded bg-surface hover:bg-surface-container-high text-on-surface font-label-md text-label-md uppercase tracking-wider transition-colors flex items-center gap-xs cursor-pointer ${isPaused ? 'border-primary text-primary' : ''}`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {isPaused ? 'play_arrow' : 'pause'}
              </span>
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <div className="flex items-center gap-xs px-sm py-[4px] bg-surface-container rounded-full border border-outline-variant">
              <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'}`}></span>
              <span className="font-label-sm text-label-sm text-on-surface">
                {isPaused ? 'SYNC PAUSED' : 'LIVE SYNC'}
              </span>
            </div>
            <button 
              onClick={handleExportCSV} 
              className="px-md py-sm border border-outline-variant rounded bg-surface hover:bg-surface-container-high text-on-surface font-label-md text-label-md uppercase tracking-wider transition-colors flex items-center gap-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">download</span> Export
            </button>
          </div>
        </div>

        {/* Main Chart Section */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded p-lg flex flex-col min-h-[400px]">
          <div className="flex justify-between items-start mb-md">
            <div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Aggregate Emissions Flux (CO2e kg/s)</h2>
              <div className="flex items-center gap-md mt-sm">
                <div className="flex items-center gap-xs">
                  <span className="w-3 h-[2px] bg-primary"></span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Current</span>
                </div>
                <div className="flex items-center gap-xs">
                  <span className="w-3 h-[2px] bg-outline border border-dashed border-outline-variant"></span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Target</span>
                </div>
                <div className="flex items-center gap-xs">
                  <span className="w-3 h-[2px] bg-secondary-fixed"></span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Baseline</span>
                </div>
              </div>
            </div>
            <div className="flex items-center bg-surface-container rounded border border-outline-variant p-[2px]">
              {(['1H', '4H', '24H'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setTimeRange(r)}
                  className={`px-md py-xs font-label-sm text-label-sm rounded transition-colors cursor-pointer ${
                    timeRange === r ? 'bg-surface-container-lowest text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Chart Placeholder */}
          <div className="flex-1 w-full relative mb-lg">
            {/* Mock Y-axis */}
            <div className="absolute left-0 top-0 bottom-0 w-[40px] flex flex-col justify-between text-right pr-sm font-label-sm text-label-sm text-on-surface-variant z-10 border-r border-outline-variant/30">
              <span>500</span>
              <span>450</span>
              <span>400</span>
              <span>350</span>
              <span>300</span>
            </div>
            {/* Mock Grid & Lines */}
            <div className="absolute left-[40px] right-0 top-0 bottom-0 flex flex-col justify-between pointer-events-none">
              <div className="w-full border-t border-outline-variant/30 h-0"></div>
              <div className="w-full border-t border-outline-variant/30 h-0"></div>
              <div className="w-full border-t border-outline-variant/30 h-0"></div>
              <div className="w-full border-t border-outline-variant/30 h-0"></div>
              <div className="w-full border-t border-outline-variant/30 h-0"></div>
            </div>
            {/* SVG Chart Lines */}
            <svg className="absolute left-[40px] right-0 top-0 bottom-0 w-[calc(100%-40px)] h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 1000 400">
              {/* Baseline Area */}
              <path className="text-secondary-fixed/20" d="M0,350 L100,340 L200,345 L300,330 L400,335 L500,320 L600,325 L700,310 L800,315 L900,300 L1000,305 L1000,400 L0,400 Z" fill="currentColor"></path>
              {/* Baseline Line */}
              <path className="text-secondary-fixed" d="M0,350 L100,340 L200,345 L300,330 L400,335 L500,320 L600,325 L700,310 L800,315 L900,300 L1000,305" fill="none" stroke="currentColor" strokeWidth="2"></path>
              {/* Target Line (Dashed) */}
              <path className="text-outline" d="M0,280 L1000,280" fill="none" stroke="currentColor" strokeDasharray="4,4" strokeWidth="1.5"></path>
              {/* Current Line (Dynamic) */}
              <path className="text-primary" d={chartPath} fill="none" stroke="currentColor" strokeWidth="2"></path>
            </svg>
            {/* Mock X-axis */}
            <div className="absolute left-[40px] right-0 -bottom-6 flex justify-between font-label-sm text-label-sm text-on-surface-variant">
              <span>{timeRange === '1H' ? '09:00' : timeRange === '4H' ? '06:00' : 'Yesterday'}</span>
              <span>{timeRange === '1H' ? '09:15' : timeRange === '4H' ? '07:00' : '18:00'}</span>
              <span>{timeRange === '1H' ? '09:30' : timeRange === '4H' ? '08:00' : '00:00'}</span>
              <span>{timeRange === '1H' ? '09:45' : timeRange === '4H' ? '09:00' : '06:00'}</span>
              <span>{timeRange === '1H' ? '10:00' : timeRange === '4H' ? '10:00' : 'Live'}</span>
            </div>
          </div>
        </div>

        {/* Key Metrics & Sensor Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
          {/* Metrics Column */}
          <div className="flex flex-col gap-md">
            <div className="bg-surface-container-lowest border border-outline-variant rounded p-lg flex flex-col justify-center h-full">
              <div className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-sm tracking-widest">Instantaneous Flux</div>
              <div className="flex items-baseline gap-xs">
                <span className="font-display-lg text-display-lg text-on-surface tracking-tighter">{co2}</span>
                <span className="font-body-md text-body-md text-on-surface-variant">kg/s</span>
              </div>
              <div className="flex items-center gap-xs mt-sm text-emerald-600">
                <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
                <span className="font-label-md text-label-md">2.4% vs T-1H</span>
              </div>
            </div>
            
            <div className="bg-surface-container-lowest border border-outline-variant rounded p-lg flex flex-col justify-center h-full">
              <div className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-sm tracking-widest">Variance to Target</div>
              <div className="flex items-baseline gap-xs">
                <span className={`font-display-lg text-display-lg tracking-tighter ${variance >= 0 ? 'text-error' : 'text-emerald-600'}`}>
                  {variance >= 0 ? `+${variance}` : variance}
                </span>
                <span className="font-body-md text-body-md text-on-surface-variant">%</span>
              </div>
              <div className="w-full bg-surface-variant h-1 mt-md rounded-full overflow-hidden">
                <div className={`h-full ${variance >= 0 ? 'bg-error' : 'bg-emerald-600'}`} style={{ width: `${Math.min(100, Math.max(10, 50 + variance * 3))}%` }}></div>
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded p-lg flex flex-col justify-center h-full">
              <div className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-xs tracking-widest">Process Analytics</div>
              <div className="grid grid-cols-2 gap-sm mt-xs text-[12px] font-mono text-on-surface-variant">
                <div>SOx: <span className="text-primary font-semibold font-mono">{sox} ppm</span></div>
                <div>NOx: <span className="text-primary font-semibold font-mono">{nox} ppm</span></div>
                <div>Temp: <span className="text-primary font-semibold font-mono">{temp} °C</span></div>
                <div>Press: <span className="text-primary font-semibold font-mono">{press} bar</span></div>
              </div>
            </div>
          </div>

          {/* Sensor Health Matrix */}
          <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded p-lg flex flex-col">
            <div className="flex justify-between items-center mb-md">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">Sensor Array Matrix</h3>
              <div className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-sm py-[2px] rounded border border-outline-variant uppercase tracking-wider">
                98.2% ONLINE
              </div>
            </div>
            <div className="flex-1 w-full overflow-x-auto border border-outline-variant rounded">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant">
                    <th className="py-sm px-md font-label-md text-label-md text-on-surface-variant uppercase tracking-wider font-medium">Node ID</th>
                    <th className="py-sm px-md font-label-md text-label-md text-on-surface-variant uppercase tracking-wider font-medium">Location</th>
                    <th className="py-sm px-md font-label-md text-label-md text-on-surface-variant uppercase tracking-wider font-medium">Status</th>
                    <th className="py-sm px-md font-label-md text-label-md text-on-surface-variant uppercase tracking-wider font-medium text-right">Latency</th>
                    <th className="py-sm px-md font-label-md text-label-md text-on-surface-variant uppercase tracking-wider font-medium text-right">Signal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant bg-surface-container-lowest">
                  {filteredNodes.map((n) => (
                    <tr key={n.id} className="hover:bg-surface-container-low transition-colors">
                      <td className="py-md px-md font-label-md text-label-md text-on-surface">{n.nodeId}</td>
                      <td className="py-md px-md font-body-md text-body-md text-on-surface-variant">{n.location}</td>
                      <td className="py-md px-md">{getStatusBadge(n.status)}</td>
                      <td className="py-md px-md font-label-md text-label-md text-on-surface text-right">{n.latency}</td>
                      <td className="py-md px-md font-label-md text-label-md text-on-surface text-right">{n.signal}</td>
                    </tr>
                  ))}
                  {filteredNodes.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-lg text-center font-mono text-body-md text-on-surface-variant">
                        No sensors found matching this search.
                      </td>
                    </tr>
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
