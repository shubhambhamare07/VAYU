import { useState, useRef, type MouseEvent } from 'react';
import DashboardLayout from '../components/DashboardLayout';

type StateName = 'Maharashtra' | 'Gujarat' | 'Odisha' | 'Jharkhand' | 'Madhya Pradesh';
type SectorFilter = 'ALL' | 'Steel' | 'Power' | 'Cement' | 'Chemical' | 'Oil';

interface StateMetrics {
  emissions: string;
  output: string;
  plants: number;
  compliance: string;
  trend: string; // SVG path
}

export default function Heatmap() {
  const [selectedState, setSelectedState] = useState<StateName | null>(null);
  const [hoveredState, setHoveredState] = useState<StateName | null>(null);
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 });
  const [sector, setSector] = useState<SectorFilter>('ALL');
  
  // Pan and Zoom
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const stateData: Record<StateName, StateMetrics> = {
    'Maharashtra': {
      emissions: '142.5 MtCO₂e',
      output: '₹18.4 Lakh Cr',
      plants: 124,
      compliance: '94.2%',
      trend: 'M0,35 L20,30 L40,32 L60,20 L80,25 L100,10',
    },
    'Gujarat': {
      emissions: '128.1 MtCO₂e',
      output: '₹16.2 Lakh Cr',
      plants: 98,
      compliance: '91.8%',
      trend: 'M0,30 L20,28 L40,25 L60,28 L80,20 L100,15',
    },
    'Odisha': {
      emissions: '168.4 MtCO₂e',
      output: '₹8.5 Lakh Cr',
      plants: 142,
      compliance: '96.5%',
      trend: 'M0,25 L20,27 L40,22 L60,18 L80,12 L100,8',
    },
    'Jharkhand': {
      emissions: '154.2 MtCO₂e',
      output: '₹7.1 Lakh Cr',
      plants: 110,
      compliance: '88.4%',
      trend: 'M0,38 L20,35 L40,30 L60,32 L80,25 L100,18',
    },
    'Madhya Pradesh': {
      emissions: '92.6 MtCO₂e',
      output: '₹9.4 Lakh Cr',
      plants: 64,
      compliance: '93.0%',
      trend: 'M0,28 L20,26 L40,28 L60,25 L80,22 L100,18',
    },
  };

  // Hotspots definitions
  const hotspots = [
    { x: 170, y: 240, sector: 'Steel', name: 'Mumbai Industrial Corridor', intensity: 'High' },
    { x: 200, y: 250, sector: 'Chemical', name: 'Pune Petrochem', intensity: 'Medium' },
    { x: 100, y: 200, sector: 'Oil', name: 'Jamnagar Refinery Cluster', intensity: 'High' },
    { x: 130, y: 190, sector: 'Power', name: 'Ahmedabad Grid', intensity: 'Medium' },
    { x: 260, y: 250, sector: 'Steel', name: 'Angul Smelter Cluster', intensity: 'High' },
    { x: 280, y: 240, sector: 'Power', name: 'Talcher Thermal Station', intensity: 'High' },
    { x: 270, y: 200, sector: 'Steel', name: 'Jamshedpur Works Area', intensity: 'High' },
    { x: 200, y: 190, sector: 'Cement', name: 'Bhopal Cement Hub', intensity: 'Low' },
  ];

  const handleZoom = (direction: 'in' | 'out') => {
    if (direction === 'in') setZoom(z => Math.min(3, z + 0.2));
    else setZoom(z => Math.max(0.5, z - 0.2));
  };

  const handleReset = () => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
  };

  // Drag pan handlers
  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - panX, y: e.clientY - panY };
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setPanX(e.clientX - dragStart.current.x);
    setPanY(e.clientY - dragStart.current.y);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleHoverState = (e: MouseEvent, stateName: StateName | null) => {
    setHoveredState(stateName);
    if (stateName) {
      const rect = e.currentTarget.getBoundingClientRect();
      const parentRect = e.currentTarget.parentElement?.getBoundingClientRect();
      if (parentRect) {
        setHoverPos({
          x: rect.left - parentRect.left + rect.width / 2,
          y: rect.top - parentRect.top - 40,
        });
      }
    }
  };

  const filteredHotspots = sector === 'ALL' ? hotspots : hotspots.filter(h => h.sector === sector);

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-[calc(100vh-64px)] overflow-hidden bg-background">
        <div className="flex-1 flex overflow-hidden h-full">
          
          {/* Map Section */}
          <div 
            className="flex-1 relative bg-[#0f141c] overflow-hidden select-none cursor-grab active:cursor-grabbing"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {/* Grid overlay */}
            <div className="absolute inset-0 pointer-events-none z-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

            {/* State Tooltip Overlay */}
            {hoveredState && (
              <div 
                className="absolute z-30 bg-surface text-on-surface p-sm border border-outline-variant rounded shadow-lg pointer-events-none flex flex-col gap-xs text-[11px] font-mono"
                style={{ left: `${hoverPos.x}px`, top: `${hoverPos.y}px`, transform: 'translateX(-50%)' }}
              >
                <div className="font-bold text-[12px] uppercase text-primary border-b border-outline-variant pb-xs">{hoveredState}</div>
                <div>Emissions: {stateData[hoveredState].emissions}</div>
                <div>Compliance: {stateData[hoveredState].compliance}</div>
              </div>
            )}

            {/* Map Controls */}
            <div className="absolute top-lg right-lg flex flex-col gap-sm z-20 pointer-events-auto">
              <div className="bg-surface/90 border border-outline-variant p-xs flex flex-col rounded shadow-sm">
                <button onClick={() => handleZoom('in')} className="p-sm hover:bg-surface-container-high rounded text-on-surface-variant flex items-center justify-center cursor-pointer">
                  <span className="material-symbols-outlined">add</span>
                </button>
                <div className="h-[1px] bg-outline-variant w-full"></div>
                <button onClick={() => handleZoom('out')} className="p-sm hover:bg-surface-container-high rounded text-on-surface-variant flex items-center justify-center cursor-pointer">
                  <span className="material-symbols-outlined">remove</span>
                </button>
                <div className="h-[1px] bg-outline-variant w-full"></div>
                <button onClick={handleReset} className="p-sm hover:bg-surface-container-high rounded text-on-surface-variant flex items-center justify-center cursor-pointer">
                  <span className="material-symbols-outlined">my_location</span>
                </button>
              </div>
            </div>

            {/* Sector filters floating card */}
            <div className="absolute top-lg left-lg bg-surface/95 border border-outline-variant p-sm flex items-center gap-xs rounded shadow-sm z-20 pointer-events-auto">
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant ml-xs">filter_alt</span>
              <div className="h-4 w-[1px] bg-outline-variant mx-xs"></div>
              {(['ALL', 'Steel', 'Power', 'Cement', 'Chemical', 'Oil'] as const).map(sec => (
                <button
                  key={sec}
                  onClick={() => setSector(sec)}
                  className={`px-sm py-xs rounded font-label-md text-label-md cursor-pointer transition-colors ${
                    sector === sec ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>

            {/* SVG Map Core */}
            <div 
              className="absolute inset-0 flex items-center justify-center z-10 transition-transform duration-75"
              style={{ transform: `translate(${panX}px, ${panY}px) scale(${zoom})`, transformOrigin: 'center' }}
            >
              <svg className="w-full max-w-[500px] aspect-square fill-none stroke-outline-variant" viewBox="0 0 400 400" strokeWidth="1.5">
                {/* 1. Maharashtra */}
                <path 
                  className={`transition-colors duration-200 cursor-pointer ${
                    selectedState === 'Maharashtra' ? 'fill-primary/20 stroke-primary stroke-2' : 'fill-surface-container-high/40 hover:fill-surface-container-highest/60'
                  }`}
                  d="M 110 210 L 150 190 L 210 210 L 200 260 L 150 280 L 120 250 Z"
                  onClick={() => setSelectedState('Maharashtra')}
                  onMouseEnter={(e) => handleHoverState(e, 'Maharashtra')}
                  onMouseLeave={(e) => handleHoverState(e, null)}
                />

                {/* 2. Gujarat */}
                <path 
                  className={`transition-colors duration-200 cursor-pointer ${
                    selectedState === 'Gujarat' ? 'fill-primary/20 stroke-primary stroke-2' : 'fill-surface-container-high/40 hover:fill-surface-container-highest/60'
                  }`}
                  d="M 70 170 L 110 160 L 130 200 L 90 220 L 60 200 Z"
                  onClick={() => setSelectedState('Gujarat')}
                  onMouseEnter={(e) => handleHoverState(e, 'Gujarat')}
                  onMouseLeave={(e) => handleHoverState(e, null)}
                />

                {/* 3. Odisha */}
                <path 
                  className={`transition-colors duration-200 cursor-pointer ${
                    selectedState === 'Odisha' ? 'fill-primary/20 stroke-primary stroke-2' : 'fill-surface-container-high/40 hover:fill-surface-container-highest/60'
                  }`}
                  d="M 220 210 L 260 200 L 290 240 L 250 270 L 210 250 Z"
                  onClick={() => setSelectedState('Odisha')}
                  onMouseEnter={(e) => handleHoverState(e, 'Odisha')}
                  onMouseLeave={(e) => handleHoverState(e, null)}
                />

                {/* 4. Jharkhand */}
                <path 
                  className={`transition-colors duration-200 cursor-pointer ${
                    selectedState === 'Jharkhand' ? 'fill-primary/20 stroke-primary stroke-2' : 'fill-surface-container-high/40 hover:fill-surface-container-highest/60'
                  }`}
                  d="M 240 170 L 280 160 L 300 190 L 260 210 L 230 200 Z"
                  onClick={() => setSelectedState('Jharkhand')}
                  onMouseEnter={(e) => handleHoverState(e, 'Jharkhand')}
                  onMouseLeave={(e) => handleHoverState(e, null)}
                />

                {/* 5. Madhya Pradesh */}
                <path 
                  className={`transition-colors duration-200 cursor-pointer ${
                    selectedState === 'Madhya Pradesh' ? 'fill-primary/20 stroke-primary stroke-2' : 'fill-surface-container-high/40 hover:fill-surface-container-highest/60'
                  }`}
                  d="M 130 160 L 210 150 L 230 200 L 150 220 Z"
                  onClick={() => setSelectedState('Madhya Pradesh')}
                  onMouseEnter={(e) => handleHoverState(e, 'Madhya Pradesh')}
                  onMouseLeave={(e) => handleHoverState(e, null)}
                />

                {/* HOTSPOTS WITH PULSING HEAT INTENSITY */}
                {filteredHotspots.map((h, i) => (
                  <g key={i}>
                    {/* Ring animation */}
                    <circle 
                      cx={h.x} 
                      cy={h.y} 
                      r="12" 
                      fill="none" 
                      stroke={h.intensity === 'High' ? '#EF4444' : h.intensity === 'Medium' ? '#F59E0B' : '#10B981'} 
                      strokeWidth="1"
                      className="animate-ping"
                      style={{ transformOrigin: `${h.x}px ${h.y}px` }}
                    ></circle>
                    <circle 
                      cx={h.x} 
                      cy={h.y} 
                      r="5" 
                      fill={h.intensity === 'High' ? '#EF4444' : h.intensity === 'Medium' ? '#F59E0B' : '#10B981'} 
                      opacity="0.8"
                    ></circle>
                  </g>
                ))}
              </svg>
            </div>

            {/* Map Legend */}
            <div className="absolute bottom-lg left-lg bg-surface/90 border border-outline-variant p-md rounded shadow-sm w-56 z-20 pointer-events-auto">
              <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest block mb-xs">Heat Hotspots</span>
              <div className="flex flex-col gap-xs text-label-sm font-label-sm text-on-surface-variant font-mono">
                <div className="flex items-center gap-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] block"></span>
                  <span>Critical High (&gt; 150Mt)</span>
                </div>
                <div className="flex items-center gap-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] block"></span>
                  <span>Stable Medium (80-150Mt)</span>
                </div>
                <div className="flex items-center gap-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] block"></span>
                  <span>Nominal Low (&lt; 80Mt)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Inspector Sidebar Drawer */}
          <div className="w-96 border-l border-outline-variant bg-surface flex flex-col h-full overflow-y-auto shrink-0 z-20">
            <div className="p-lg border-b border-outline-variant">
              <h2 className="text-headline-lg font-headline-lg text-on-surface font-semibold">Macro GIS Oversight</h2>
              <p className="text-body-md text-body-md text-on-surface-variant mt-xs">Aggregate telemetry indicators categorized by federal industrial states.</p>
            </div>

            <div className="p-lg flex-1 flex flex-col gap-xl">
              {selectedState ? (
                // State Inspector Card
                <div className="flex flex-col gap-lg animate-fade-in">
                  <div className="flex justify-between items-center border-b border-outline-variant pb-sm">
                    <h3 className="font-headline-sm text-headline-sm text-primary font-semibold uppercase">{selectedState}</h3>
                    <button onClick={() => setSelectedState(null)} className="text-on-surface-variant hover:text-primary cursor-pointer">
                      <span className="material-symbols-outlined">close</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-md">
                    <div className="bg-surface-container p-sm rounded border border-outline-variant/50">
                      <span className="text-[10px] font-mono text-on-surface-variant uppercase block mb-xs">Aggregate Carbon</span>
                      <span className="text-body-md font-body-md font-semibold text-primary font-mono">{stateData[selectedState].emissions}</span>
                    </div>

                    <div className="bg-surface-container p-sm rounded border border-outline-variant/50">
                      <span className="text-[10px] font-mono text-on-surface-variant uppercase block mb-xs">Compliance Ratio</span>
                      <span className="text-body-md font-body-md font-semibold text-primary font-mono">{stateData[selectedState].compliance}</span>
                    </div>

                    <div className="bg-surface-container p-sm rounded border border-outline-variant/50">
                      <span className="text-[10px] font-mono text-on-surface-variant uppercase block mb-xs">Active Plants</span>
                      <span className="text-body-md font-body-md font-semibold text-primary font-mono">{stateData[selectedState].plants}</span>
                    </div>

                    <div className="bg-surface-container p-sm rounded border border-outline-variant/50">
                      <span className="text-[10px] font-mono text-on-surface-variant uppercase block mb-xs">Industrial GVA</span>
                      <span className="text-body-md font-body-md font-semibold text-primary font-mono">{stateData[selectedState].output}</span>
                    </div>
                  </div>

                  {/* Historical Trend Line Graph */}
                  <div className="border border-outline-variant p-md rounded bg-surface-container">
                    <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest mb-md block">Historical Emissions Trend</span>
                    <div className="h-28 w-full relative flex items-end">
                      <svg className="w-full h-full text-primary" preserveAspectRatio="none" viewBox="0 0 100 40">
                        <path fill="none" stroke="currentColor" strokeWidth="2" d={stateData[selectedState].trend}></path>
                      </svg>
                    </div>
                  </div>

                  <button className="w-full py-md bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider hover:bg-tertiary transition-colors rounded cursor-pointer shadow-sm">
                    View Plant Inventory
                  </button>
                </div>
              ) : (
                // Defaults to Summary list
                <div className="space-y-md">
                  <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest block mb-xs">Regional Performance</span>
                  <div className="flex flex-col gap-sm">
                    {(Object.keys(stateData) as StateName[]).map((stName) => (
                      <div 
                        key={stName}
                        onClick={() => setSelectedState(stName)}
                        className="p-md bg-surface-container hover:bg-surface-container-high border border-outline-variant rounded transition-all cursor-pointer flex justify-between items-center group"
                      >
                        <div>
                          <div className="font-body-md text-body-md font-semibold text-on-surface group-hover:text-primary transition-colors">{stName}</div>
                          <div className="text-[11px] font-mono text-on-surface-variant mt-xs">Plants: {stateData[stName].plants}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-body-md text-body-md font-bold text-primary font-mono">{stateData[stName].emissions.split(' ')[0]}</div>
                          <div className="text-[10px] font-mono text-emerald-600 font-semibold">{stateData[stName].compliance} Comp</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
