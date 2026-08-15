import DashboardLayout from '../components/DashboardLayout';

export default function GovernmentPortal() {
  return (
    <DashboardLayout>
      <div className="flex flex-col w-full h-full p-xl gap-xl">
        <div className="flex flex-col gap-sm max-w-4xl">
          <div className="text-label-md font-label-md text-secondary tracking-widest uppercase">National Carbon Intelligence Platform</div>
          <h1 className="text-display-lg font-display-lg text-primary tracking-tight font-semibold">Oversight & Targets</h1>
          <p className="text-body-lg font-body-lg text-on-surface-variant max-w-2xl mt-unit">
            Real-time telemetry and macroeconomic indicators tracking national progress toward NDC commitments. Data aggregated across 4,200 industrial endpoints.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          
          {/* NDC Progression Tracker */}
          <div className="col-span-1 md:col-span-2 bg-surface-container-lowest border border-outline-variant p-lg flex flex-col gap-lg min-h-[400px] rounded shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-headline-sm font-headline-sm text-primary font-medium">NDC Progression Tracker</h2>
              <div className="flex items-center gap-xs px-sm py-[4px] bg-primary-container text-on-primary-container rounded-full">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                <span className="text-label-sm font-label-sm font-semibold">LIVE FEED</span>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-between gap-xl">
              <div className="flex items-end gap-sm">
                <span className="text-display-lg font-display-lg text-primary leading-none font-bold">2.41</span>
                <span className="text-body-lg font-body-lg text-on-surface-variant mb-unit font-mono">GtCO₂e / Yr</span>
              </div>

              <div className="w-full bg-surface-container h-unit rounded-full overflow-hidden relative">
                <div className="absolute top-0 left-0 h-full bg-primary" style={{ width: '68%' }}></div>
                <div className="absolute top-0 left-[80%] h-full w-[2px] bg-error z-10"></div>
              </div>

              <div className="flex justify-between text-label-md font-label-md text-on-surface-variant font-mono">
                <span>Current Trajectory (68%)</span>
                <span className="text-error font-semibold">2030 Target (1.9 Gt)</span>
              </div>

              <div className="h-48 w-full relative">
                <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                  <path d="M0,100 L0,50 C20,40 30,60 50,45 C70,30 80,50 100,20 L100,100 Z" fill="rgba(220,226,247,0.3)"></path>
                  <path d="M0,50 C20,40 30,60 50,45 C70,30 80,50 100,20" fill="none" stroke="#141b2b" strokeWidth="2"></path>
                  <path d="M0,80 L100,80" fill="none" stroke="#ba1a1a" strokeDasharray="4" strokeWidth="1"></path>
                </svg>
              </div>
            </div>
          </div>

          {/* Sector Breakdown */}
          <div className="col-span-1 bg-surface-container border border-outline-variant p-lg flex flex-col gap-md relative overflow-hidden rounded shadow-sm">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary-fixed/20 rounded-full blur-3xl mix-blend-multiply"></div>
            <h2 className="text-headline-sm font-headline-sm text-primary z-10 font-medium">Sector Breakdown</h2>
            
            <div className="flex-1 flex flex-col gap-sm z-10 overflow-y-auto pr-sm">
              <div className="flex flex-col gap-xs py-sm border-b border-outline-variant/50">
                <div className="flex justify-between items-center font-mono">
                  <span className="text-body-md font-body-md text-primary font-sans font-medium">Iron & Steel</span>
                  <span className="text-label-md font-label-md text-on-surface-variant">32%</span>
                </div>
                <div className="w-full bg-surface-container-highest h-[4px] rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: '32%' }}></div>
                </div>
              </div>

              <div className="flex flex-col gap-xs py-sm border-b border-outline-variant/50">
                <div className="flex justify-between items-center font-mono">
                  <span className="text-body-md font-body-md text-primary font-sans font-medium">Power Generation</span>
                  <span className="text-label-md font-label-md text-on-surface-variant">28%</span>
                </div>
                <div className="w-full bg-surface-container-highest h-[4px] rounded-full overflow-hidden">
                  <div className="h-full bg-secondary" style={{ width: '28%' }}></div>
                </div>
              </div>

              <div className="flex flex-col gap-xs py-sm border-b border-outline-variant/50">
                <div className="flex justify-between items-center font-mono">
                  <span className="text-body-md font-body-md text-primary font-sans font-medium">Cement</span>
                  <span className="text-label-md font-label-md text-on-surface-variant">18%</span>
                </div>
                <div className="w-full bg-surface-container-highest h-[4px] rounded-full overflow-hidden">
                  <div className="h-full bg-tertiary" style={{ width: '18%' }}></div>
                </div>
              </div>

              <div className="flex flex-col gap-xs py-sm border-b border-outline-variant/50">
                <div className="flex justify-between items-center font-mono">
                  <span className="text-body-md font-body-md text-primary font-sans font-medium">Agriculture</span>
                  <span className="text-label-md font-label-md text-on-surface-variant">12%</span>
                </div>
                <div className="w-full bg-surface-container-highest h-[4px] rounded-full overflow-hidden">
                  <div className="h-full bg-outline" style={{ width: '12%' }}></div>
                </div>
              </div>

              <div className="flex flex-col gap-xs py-sm">
                <div className="flex justify-between items-center font-mono">
                  <span className="text-body-md font-body-md text-primary font-sans font-medium">Transport</span>
                  <span className="text-label-md font-label-md text-on-surface-variant">10%</span>
                </div>
                <div className="w-full bg-surface-container-highest h-[4px] rounded-full overflow-hidden">
                  <div className="h-full bg-outline-variant" style={{ width: '10%' }}></div>
                </div>
              </div>
            </div>
            
            <button className="mt-auto pt-md w-full text-left text-label-md font-label-md text-primary hover:text-secondary transition-colors uppercase tracking-wider flex items-center gap-xs cursor-pointer font-medium">
              View Full Taxonomy <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-lg mt-md">
          {/* Industrial Heatmap Placeholder */}
          <div className="bg-surface-container-lowest border border-outline-variant flex flex-col min-h-[400px] rounded shadow-sm overflow-hidden">
            <div className="p-md border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
              <h3 className="text-headline-sm font-headline-sm text-primary font-medium">Industrial Heatmap</h3>
              <button className="p-xs hover:bg-surface-container-high rounded transition-colors cursor-pointer">
                <span className="material-symbols-outlined text-on-surface-variant">filter_list</span>
              </button>
            </div>
            <div className="flex-1 w-full relative bg-surface-container-highest">
              {/* Dummy Map Visual Representing India Cluster Densities */}
              <div className="absolute inset-0 flex items-center justify-center text-on-surface-variant font-mono text-label-sm uppercase tracking-wider">
                Industrial Clusters Overlay Sync [ACTIVE]
              </div>
              <div className="absolute bottom-md right-md bg-surface-container-lowest border border-outline-variant p-sm flex flex-col gap-xs shadow-sm">
                <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-wider">Emission Density</span>
                <div className="flex items-center gap-xs">
                  <span className="text-[10px] text-on-surface-variant">Low</span>
                  <div className="w-24 h-2 bg-gradient-to-r from-blue-500 via-yellow-500 to-red-500 rounded-full"></div>
                  <span className="text-[10px] text-on-surface-variant">High</span>
                </div>
              </div>
            </div>
          </div>

          {/* Policy Intervention Impact */}
          <div className="bg-surface-container-lowest border border-outline-variant flex flex-col rounded shadow-sm overflow-hidden">
            <div className="p-md border-b border-outline-variant bg-surface-container-low">
              <h3 className="text-headline-sm font-headline-sm text-primary font-medium">Policy Intervention Impact</h3>
            </div>
            <div className="flex-1 p-lg flex flex-col justify-center">
              <div className="w-full overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[500px]">
                  <thead>
                    <tr className="border-b border-outline-variant">
                      <th className="py-sm px-xs text-label-md font-label-md text-on-surface-variant uppercase font-semibold">Policy</th>
                      <th className="py-sm px-xs text-label-md font-label-md text-on-surface-variant uppercase font-semibold">Status</th>
                      <th className="py-sm px-xs text-label-md font-label-md text-on-surface-variant uppercase font-semibold text-right">Est. Abatement (Mt)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-outline-variant/50 hover:bg-surface-container-low transition-colors">
                      <td className="py-md px-xs text-body-md font-body-md text-primary font-medium">National Green Hydrogen Mission</td>
                      <td className="py-md px-xs">
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-[10px] uppercase font-bold tracking-wider rounded">Active</span>
                      </td>
                      <td className="py-md px-xs text-label-md font-label-md text-right text-primary font-mono">50.0</td>
                    </tr>
                    <tr className="border-b border-outline-variant/50 hover:bg-surface-container-low transition-colors">
                      <td className="py-md px-xs text-body-md font-body-md text-primary font-medium">Perform, Achieve, Trade (PAT) Cycle VII</td>
                      <td className="py-md px-xs">
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-[10px] uppercase font-bold tracking-wider rounded">Active</span>
                      </td>
                      <td className="py-md px-xs text-label-md font-label-md text-right text-primary font-mono">32.5</td>
                    </tr>
                    <tr className="border-b border-outline-variant/50 hover:bg-surface-container-low transition-colors">
                      <td className="py-md px-xs text-body-md font-body-md text-primary font-medium">Carbon Credit Trading Scheme (CCTS)</td>
                      <td className="py-md px-xs">
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-[10px] uppercase font-bold tracking-wider rounded">Drafting</span>
                      </td>
                      <td className="py-md px-xs text-label-md font-label-md text-right text-on-surface-variant font-mono">TBD</td>
                    </tr>
                    <tr className="hover:bg-surface-container-low transition-colors">
                      <td className="py-md px-xs text-body-md font-body-md text-primary font-medium">EV Subsidy Framework Phase III</td>
                      <td className="py-md px-xs">
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 text-[10px] uppercase font-bold tracking-wider rounded">Proposed</span>
                      </td>
                      <td className="py-md px-xs text-label-md font-label-md text-right text-on-surface-variant font-mono">15.2</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
