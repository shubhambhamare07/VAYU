import { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';

type NodeName = 'Blast Furnace' | 'Boiler' | 'Cooling Tower' | 'Turbine';

interface NodeTelemetry {
  status: string;
  temp: string;
  pressure: string;
  efficiency: string;
  output: string;
  description: string;
}

export default function DigitalTwin() {
  const [activeNode, setActiveNode] = useState<NodeName | null>(null);
  
  // Sliders
  const [coal, setCoal] = useState(60);
  const [hydrogen, setHydrogen] = useState(20);
  const [biomass, setBiomass] = useState(20);
  const [efficiency, setEfficiency] = useState(90);
  const [temperature, setTemperature] = useState(1650);
  const [pressure, setPressure] = useState(2.4);

  // Auto normalizer for fuel percentages to ensure sum <= 100
  const handleFuelChange = (type: 'coal' | 'hydrogen' | 'biomass', val: number) => {
    if (type === 'coal') {
      setCoal(val);
      const remaining = 100 - val;
      const sum = hydrogen + biomass;
      if (sum > 0) {
        setHydrogen(Math.round((hydrogen / sum) * remaining));
        setBiomass(Math.round((biomass / sum) * remaining));
      } else {
        setHydrogen(Math.round(remaining / 2));
        setBiomass(Math.round(remaining / 2));
      }
    } else if (type === 'hydrogen') {
      setHydrogen(val);
      const remaining = 100 - val;
      const sum = coal + biomass;
      if (sum > 0) {
        setCoal(Math.round((coal / sum) * remaining));
        setBiomass(Math.round((biomass / sum) * remaining));
      } else {
        setCoal(Math.round(remaining / 2));
        setBiomass(Math.round(remaining / 2));
      }
    } else {
      setBiomass(val);
      const remaining = 100 - val;
      const sum = coal + hydrogen;
      if (sum > 0) {
        setCoal(Math.round((coal / sum) * remaining));
        setHydrogen(Math.round((hydrogen / sum) * remaining));
      } else {
        setCoal(Math.round(remaining / 2));
        setHydrogen(Math.round(remaining / 2));
      }
    }
  };

  // Math equations for dynamic output
  const baseEmissions = 1250;
  // Emissions reduced by efficiency, hydrogen, and biomass substitution
  const emissions = parseFloat(
    (
      baseEmissions *
      (coal / 100) *
      (1 - (hydrogen / 100) * 0.7) *
      (1 - (biomass / 100) * 0.4) *
      (1.8 - efficiency / 100)
    ).toFixed(1)
  );
  
  const savedCredits = parseFloat((baseEmissions - emissions).toFixed(1));
  const financialSavings = parseFloat((savedCredits * 42.85).toFixed(2));

  // Node telemetry specs
  const nodeSpecs: Record<NodeName, NodeTelemetry> = {
    'Blast Furnace': {
      status: 'Nominal',
      temp: `${temperature}°C`,
      pressure: `${pressure.toFixed(1)} bar`,
      efficiency: `${efficiency}%`,
      output: `${(340 * (efficiency / 100)).toFixed(0)} t/h`,
      description: 'Primary reduction furnace converting iron ore into liquid pig iron. Fuel mix updates dynamically dictate core blast thermodynamic zones.',
    },
    'Boiler': {
      status: 'Active',
      temp: '540°C',
      pressure: '160 bar',
      efficiency: `${(efficiency * 0.95).toFixed(0)}%`,
      output: '850 t/h Steam',
      description: 'Generates high-pressure superheated steam using process off-gas and biomass auxiliary heaters.',
    },
    'Cooling Tower': {
      status: 'Nominal',
      temp: '28°C',
      pressure: '3.2 bar',
      efficiency: '98%',
      output: '12,500 m³/h',
      description: 'Maintains condenser water circulation loop, regulating turbine exhaust backpressure levels.',
    },
    'Turbine': {
      status: 'Generating',
      temp: '120°C',
      pressure: '0.08 bar',
      efficiency: `${(efficiency * 0.45).toFixed(0)}%`,
      output: `${(120 * (efficiency / 100)).toFixed(1)} MW`,
      description: 'Multi-stage steam turbine directly coupled to the high-efficiency electrical generator.',
    },
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-[calc(100vh-64px)] overflow-hidden bg-background">
        
        {/* Header Block */}
        <div className="px-xl py-lg flex justify-between items-center bg-surface border-b border-outline-variant shrink-0">
          <div>
            <div className="text-label-sm font-label-sm text-primary mb-xs tracking-widest uppercase font-mono">Digital Twin Engine V1.0</div>
            <h1 className="text-headline-lg font-headline-lg text-on-surface font-semibold">BF-04 Operations & Simulation</h1>
          </div>
          <div className="flex items-center gap-md">
            <div className="flex items-center gap-xs px-sm py-[4px] bg-[#10B981]/15 text-[#10B981] rounded-full border border-[#10B981]/30">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
              <span className="text-label-sm font-label-sm font-semibold">SIMULATION MODE ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Workspace Layout */}
        <div className="flex-1 grid grid-cols-12 gap-0 overflow-hidden">
          
          {/* Left Panel: Sliders & Controls */}
          <div className="col-span-12 lg:col-span-3 border-r border-outline-variant bg-surface flex flex-col h-full overflow-y-auto">
            <div className="p-lg flex flex-col gap-lg">
              
              {/* Output Readout */}
              <div className="bg-surface-container-low border border-outline-variant p-md rounded-lg flex flex-col gap-sm">
                <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest">Calculated Performance</span>
                <div className="flex justify-between items-baseline mt-xs">
                  <span className="text-display-sm font-display-sm text-primary font-bold">{emissions.toLocaleString()}</span>
                  <span className="text-label-sm font-label-sm text-on-surface-variant font-mono">tCO₂e / Yr</span>
                </div>
                <div className="w-full h-1 bg-surface-container-highest rounded overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${Math.min(100, (emissions / baseEmissions) * 100)}%` }}></div>
                </div>
                <div className="flex justify-between items-center text-label-sm font-label-sm text-on-surface-variant">
                  <span>Carbon Emissions</span>
                  <span className="text-emerald-600 font-semibold">-{savedCredits.toLocaleString()}t ({((savedCredits / baseEmissions) * 100).toFixed(0)}%)</span>
                </div>
              </div>

              {/* Sliders: Fuel Mix */}
              <div className="flex flex-col gap-md border-t border-outline-variant pt-md">
                <span className="text-label-sm font-label-sm text-primary uppercase tracking-widest font-semibold">Fuel Mixture Matrix</span>
                
                <div className="flex flex-col gap-xs">
                  <div className="flex justify-between text-label-md font-label-md">
                    <span className="text-on-surface-variant">Coal Fuel</span>
                    <span className="font-mono text-primary font-semibold">{coal}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={coal}
                    onChange={(e) => handleFuelChange('coal', parseInt(e.target.value))}
                    className="w-full accent-primary bg-surface-container-high h-1 rounded-lg cursor-pointer"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <div className="flex justify-between text-label-md font-label-md">
                    <span className="text-on-surface-variant">Hydrogen Injection</span>
                    <span className="font-mono text-primary font-semibold">{hydrogen}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={hydrogen}
                    onChange={(e) => handleFuelChange('hydrogen', parseInt(e.target.value))}
                    className="w-full accent-primary bg-surface-container-high h-1 rounded-lg cursor-pointer"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <div className="flex justify-between text-label-md font-label-md">
                    <span className="text-on-surface-variant">Biomass Auxiliary</span>
                    <span className="font-mono text-primary font-semibold">{biomass}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={biomass}
                    onChange={(e) => handleFuelChange('biomass', parseInt(e.target.value))}
                    className="w-full accent-primary bg-surface-container-high h-1 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Sliders: Physical Parameters */}
              <div className="flex flex-col gap-md border-t border-outline-variant pt-md">
                <span className="text-label-sm font-label-sm text-primary uppercase tracking-widest font-semibold">Operational Bounds</span>
                
                <div className="flex flex-col gap-xs">
                  <div className="flex justify-between text-label-md font-label-md">
                    <span className="text-on-surface-variant">Blast Efficiency</span>
                    <span className="font-mono text-primary font-semibold">{efficiency}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="75" 
                    max="98" 
                    value={efficiency}
                    onChange={(e) => setEfficiency(parseInt(e.target.value))}
                    className="w-full accent-primary bg-surface-container-high h-1 rounded-lg cursor-pointer"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <div className="flex justify-between text-label-md font-label-md">
                    <span className="text-on-surface-variant">Tuyere Temp</span>
                    <span className="font-mono text-primary font-semibold">{temperature}°C</span>
                  </div>
                  <input 
                    type="range" 
                    min="1400" 
                    max="2200" 
                    value={temperature}
                    onChange={(e) => setTemperature(parseInt(e.target.value))}
                    className="w-full accent-primary bg-surface-container-high h-1 rounded-lg cursor-pointer"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <div className="flex justify-between text-label-md font-label-md">
                    <span className="text-on-surface-variant">Gas Pressure</span>
                    <span className="font-mono text-primary font-semibold">{pressure.toFixed(1)} bar</span>
                  </div>
                  <input 
                    type="range" 
                    min="1.0" 
                    max="4.0" 
                    step="0.1"
                    value={pressure}
                    onChange={(e) => setPressure(parseFloat(e.target.value))}
                    className="w-full accent-primary bg-surface-container-high h-1 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Center Column: Interactive Plant SVG */}
          <div className="col-span-12 lg:col-span-6 relative bg-[#151b22] h-full flex flex-col justify-center items-center overflow-hidden">
            {/* Grid overlay */}
            <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

            <div className="w-full max-w-[500px] aspect-[4/3] relative z-10 flex items-center justify-center">
              <svg className="w-full h-full" viewBox="0 0 600 450">
                {/* CSS styles inside SVG for animated flows */}
                <style>
                  {`
                    @keyframes dash {
                      to {
                        stroke-dashoffset: -40;
                      }
                    }
                    .flow-line {
                      stroke-dasharray: 8 4;
                      animation: dash 2s linear infinite;
                    }
                    .smoke-cloud {
                      transform-origin: 222px 100px;
                      animation: floatSmoke 3s ease-in-out infinite;
                    }
                    @keyframes floatSmoke {
                      0%, 100% { transform: translateY(0) scale(1); opacity: 0.4; }
                      50% { transform: translateY(-15px) scale(1.1); opacity: 0.7; }
                    }
                  `}
                </style>

                {/* ANIMATED PIPELINES & FLOWS */}
                {/* Furnace to Boiler Pipeline */}
                <path d="M 230 240 L 360 240" stroke="#778297" strokeWidth="6" fill="none"></path>
                <path className="flow-line" d="M 230 240 L 360 240" stroke="#ef4444" strokeWidth="2" fill="none"></path>

                {/* Boiler to Turbine Pipeline */}
                <path d="M 400 210 L 400 130 L 150 130 L 150 170" stroke="#778297" strokeWidth="4" fill="none"></path>
                <path className="flow-line" d="M 400 210 L 400 130 L 150 130 L 150 170" stroke="#3b82f6" strokeWidth="2" fill="none" style={{ animationDuration: `${(100 - efficiency) * 0.05}s` }}></path>

                {/* Turbine to Cooling Tower Pipeline */}
                <path d="M 170 210 L 170 330 L 290 330" stroke="#778297" strokeWidth="4" fill="none"></path>
                <path className="flow-line" d="M 170 210 L 170 330 L 290 330" stroke="#06b6d4" strokeWidth="2" fill="none"></path>

                {/* Chimney Smoke Stack */}
                <path d="M 220 190 L 220 110" stroke="#778297" strokeWidth="12" fill="none"></path>
                {/* Animated Smoke particles */}
                <circle className="smoke-cloud" cx="220" cy="90" r={`${10 + (coal/10)}`} fill="#7d8497" opacity="0.5"></circle>
                <circle className="smoke-cloud" cx="230" cy="80" r={`${6 + (coal/15)}`} fill="#7d8497" opacity="0.3" style={{ animationDelay: '1s' }}></circle>

                {/* EQUIPMENT NODES */}
                {/* 1. BLAST FURNACE */}
                <g 
                  className={`cursor-pointer transition-all duration-300 ${activeNode === 'Blast Furnace' ? 'drop-shadow-[0_0_12px_rgba(239,68,68,0.5)]' : 'hover:drop-shadow-[0_0_6px_rgba(255,255,255,0.2)]'}`}
                  onClick={() => setActiveNode('Blast Furnace')}
                >
                  <path d="M 190 290 L 210 190 L 250 190 L 270 290 L 250 330 L 210 330 Z" fill="#2e3132" stroke={activeNode === 'Blast Furnace' ? '#ef4444' : '#778297'} strokeWidth="3"></path>
                  <path d="M 215 320 Q 230 270 245 320" fill="none" stroke="#ef4444" strokeWidth="4" className="animate-pulse"></path>
                  <text x="230" y="270" fill="#ffffff" fontSize="11" textAnchor="middle" fontWeight="bold">FURNACE</text>
                  {/* Status indicator dot */}
                  <circle cx="230" cy="205" r="4" fill="#10b981"></circle>
                </g>

                {/* 2. BOILER */}
                <g 
                  className={`cursor-pointer transition-all duration-300 ${activeNode === 'Boiler' ? 'drop-shadow-[0_0_12px_rgba(245,158,11,0.5)]' : 'hover:drop-shadow-[0_0_6px_rgba(255,255,255,0.2)]'}`}
                  onClick={() => setActiveNode('Boiler')}
                >
                  <rect x="360" y="200" width="80" height="90" rx="6" fill="#2e3132" stroke={activeNode === 'Boiler' ? '#f59e0b' : '#778297'} strokeWidth="3"></rect>
                  <path d="M 370 230 L 430 230 M 370 260 L 430 260" stroke="#778297" strokeWidth="2"></path>
                  <text x="400" y="250" fill="#ffffff" fontSize="11" textAnchor="middle" fontWeight="bold">BOILER</text>
                  <circle cx="400" cy="215" r="4" fill="#10b981"></circle>
                </g>

                {/* 3. TURBINE */}
                <g 
                  className={`cursor-pointer transition-all duration-300 ${activeNode === 'Turbine' ? 'drop-shadow-[0_0_12px_rgba(59,130,246,0.5)]' : 'hover:drop-shadow-[0_0_6px_rgba(255,255,255,0.2)]'}`}
                  onClick={() => setActiveNode('Turbine')}
                >
                  <ellipse cx="150" cy="200" rx="30" ry="30" fill="#2e3132" stroke={activeNode === 'Turbine' ? '#3b82f6' : '#778297'} strokeWidth="3"></ellipse>
                  <path className="origin-[150px_200px]" d="M 125 200 L 175 200 M 150 175 L 150 225" stroke="#778297" strokeWidth="2" style={{ transformOrigin: '150px 200px', animation: `spin ${10 / (efficiency - 70)}s linear infinite` }}></path>
                  <text x="150" y="255" fill="#ffffff" fontSize="10" textAnchor="middle" fontWeight="bold">TURBINE</text>
                  <circle cx="150" cy="180" r="4" fill="#10b981"></circle>
                </g>

                {/* 4. COOLING TOWER */}
                <g 
                  className={`cursor-pointer transition-all duration-300 ${activeNode === 'Cooling Tower' ? 'drop-shadow-[0_0_12px_rgba(6,182,212,0.5)]' : 'hover:drop-shadow-[0_0_6px_rgba(255,255,255,0.2)]'}`}
                  onClick={() => setActiveNode('Cooling Tower')}
                >
                  <path d="M 290 350 L 310 290 L 350 290 L 370 350 Z" fill="#2e3132" stroke={activeNode === 'Cooling Tower' ? '#06b6d4' : '#778297'} strokeWidth="3"></path>
                  <path d="M 315 295 L 345 295" stroke="#06b6d4" strokeWidth="3" opacity="0.6" className="animate-pulse"></path>
                  <text x="330" y="330" fill="#ffffff" fontSize="10" textAnchor="middle" fontWeight="bold">COOLING</text>
                  <circle cx="330" cy="305" r="4" fill="#10b981"></circle>
                </g>
              </svg>
            </div>

            {/* Instruction tooltip */}
            <div className="absolute bottom-md text-label-md font-label-md text-on-surface-variant/80 uppercase tracking-widest font-mono">
              Click any equipment node to inspect telemetry
            </div>
          </div>

          {/* Right Panel: Anomaly Insights & Dynamic Graph OR Telemetry Drawer */}
          <div className="col-span-12 lg:col-span-3 border-l border-outline-variant bg-surface h-full flex flex-col overflow-y-auto">
            
            {activeNode ? (
              // Telemetry Drawer
              <div className="flex flex-col h-full animate-fade-in">
                <div className="p-lg bg-surface-container-low border-b border-outline-variant flex justify-between items-center">
                  <div className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-primary">analytics</span>
                    <h2 className="text-headline-sm font-headline-sm text-on-surface font-semibold">{activeNode}</h2>
                  </div>
                  <button onClick={() => setActiveNode(null)} className="text-on-surface-variant hover:text-primary cursor-pointer">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
                
                <div className="p-lg flex-1 flex flex-col gap-lg">
                  <div className="space-y-sm">
                    <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest">Active Specifications</span>
                    <p className="text-body-md text-body-md text-on-surface-variant leading-relaxed">{nodeSpecs[activeNode].description}</p>
                  </div>

                  <div className="space-y-md border-t border-outline-variant pt-md">
                    <div className="flex justify-between items-center">
                      <span className="text-body-md text-on-surface-variant">Operating Status</span>
                      <span className="px-sm py-xs bg-green-150 text-green-800 text-[10px] uppercase font-bold tracking-wider rounded font-mono">
                        {nodeSpecs[activeNode].status}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-body-md text-on-surface-variant">Core Temperature</span>
                      <span className="text-body-md text-on-surface font-mono font-semibold">{nodeSpecs[activeNode].temp}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-body-md text-on-surface-variant">Pressure State</span>
                      <span className="text-body-md text-on-surface font-mono font-semibold">{nodeSpecs[activeNode].pressure}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-body-md text-on-surface-variant">Effective Efficiency</span>
                      <span className="text-body-md text-on-surface font-mono font-semibold">{nodeSpecs[activeNode].efficiency}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-body-md text-on-surface-variant">Measured Output</span>
                      <span className="text-body-md text-on-surface font-mono font-semibold">{nodeSpecs[activeNode].output}</span>
                    </div>
                  </div>

                  <div className="mt-auto border-t border-outline-variant pt-md">
                    <button className="w-full py-sm bg-surface text-on-surface border border-outline-variant hover:bg-surface-container-high transition-colors font-label-md text-label-md uppercase tracking-wider rounded cursor-pointer shadow-sm">
                      Calibrate Sensors
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              // Default view showing insights & dynamic trajectory forecast chart
              <div className="flex flex-col h-full">
                <div className="p-lg bg-surface-container-low border-b border-outline-variant">
                  <div className="flex items-center gap-sm mb-md">
                    <span className="material-symbols-outlined text-primary">smart_toy</span>
                    <h2 className="text-headline-sm font-headline-sm text-on-surface font-semibold">VAYU Simulation</h2>
                  </div>
                  <p className="text-body-md font-body-md text-on-surface-variant leading-relaxed">
                    Dynamic mathematical simulator projecting offset credit values based on process parameter variables.
                  </p>
                </div>

                <div className="p-lg space-y-xl flex-1 flex flex-col">
                  {/* Financial projections */}
                  <div>
                    <h3 className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest mb-md">Financial Projections</h3>
                    <div className="space-y-sm bg-surface-container border border-outline-variant p-md rounded">
                      <div className="flex justify-between">
                        <span className="text-body-md text-on-surface-variant">Projected Savings</span>
                        <span className="text-body-md text-emerald-600 font-semibold font-mono">${financialSavings.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between border-t border-outline-variant pt-xs">
                        <span className="text-body-md text-on-surface-variant">Estimated Credits</span>
                        <span className="text-body-md text-primary font-mono">{savedCredits} VNC</span>
                      </div>
                    </div>
                  </div>

                  {/* Future emissions chart */}
                  <div className="mt-auto">
                    <h3 className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest mb-md">Projected Emissions Trend</h3>
                    <div className="h-36 w-full border border-outline-variant p-sm relative flex items-end rounded bg-[#151b22]/10">
                      {/* Live updating SVG chart based on slider values! */}
                      <svg className="w-full h-full text-[#10B981]" preserveAspectRatio="none" viewBox="0 0 100 40">
                        {/* We dynamically generate the coordinate path */}
                        <path 
                          fill="none" 
                          stroke="currentColor" 
                          strokeWidth="2"
                          d={`M0,${35 * (emissions/1250)} L25,${30 * (emissions/1250)} L50,${28 * (emissions/1250)} L75,${20 * (emissions/1250)} L100,${15 * (emissions/1250)}`}
                        ></path>
                        <path 
                          fill="rgba(16,185,129,0.08)"
                          d={`M0,${35 * (emissions/1250)} L25,${30 * (emissions/1250)} L50,${28 * (emissions/1250)} L75,${20 * (emissions/1250)} L100,${15 * (emissions/1250)} L100,40 L0,40 Z`}
                        ></path>
                        <line className="text-outline-variant" stroke="currentColor" strokeDasharray="2,2" strokeWidth="0.5" x1="0" x2="100" y1="20" y2="20"></line>
                      </svg>
                      <div className="absolute top-sm right-sm text-[10px] font-mono text-on-surface bg-surface border border-outline-variant px-xs py-[2px] rounded">
                        T+4h: {emissions.toFixed(0)}t
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
