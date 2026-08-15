import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface Asset {
  id: string;
  symbol: string;
  name: string;
  description: string;
  lastPrice: number;
  changePercent: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  availableSupply: number;
  totalSupply: number;
  isin: string;
  methodology: string;
  durability: string;
  registry: string;
  vintage: string;
  location: string;
  projectDetail: string;
}

export default function CarbonCreditDetail() {
  const { symbol } = useParams<{ symbol: string }>();
  const navigate = useNavigate();
  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAssetDetail = async () => {
      try {
        const data = await api.get(`/trading/assets/${symbol}`);
        setAsset(data);
      } catch (err: any) {
        console.error('Failed to load asset details:', err);
        setError(err.message || 'Asset details not found');
      } finally {
        setLoading(false);
      }
    };
    fetchAssetDetail();
  }, [symbol]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-background">
          <div className="flex flex-col items-center gap-md">
            <span className="material-symbols-outlined animate-spin text-[32px] text-primary">progress_activity</span>
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Syncing Credit Ledger...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !asset) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-margin">
          <div className="bg-surface-container border border-outline-variant p-lg max-w-md text-center rounded-xl shadow-sm">
            <span className="material-symbols-outlined text-[48px] text-error mb-md">warning</span>
            <h2 className="font-headline-sm text-headline-sm text-on-background mb-xs">Asset Listing Missing</h2>
            <p className="font-body-md text-body-md text-on-surface-variant mb-md">{error || 'This asset is currently not listed for trading.'}</p>
            <Link to="/dashboard/trading" className="bg-primary text-on-primary px-lg py-sm rounded font-label-md text-label-md uppercase cursor-pointer">
              Back to Exchange
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const progressPercent = (asset.availableSupply / asset.totalSupply) * 100;

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full relative min-h-[calc(100vh-64px)] overflow-x-hidden">
        <div className="px-lg xl:px-xxl py-margin">
          
          <div className="flex flex-col lg:flex-row gap-lg justify-between items-start mb-margin">
            <div>
              <div className="flex items-center gap-xs mb-sm">
                <span className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest">Asset Specifics</span>
                <span className="w-1 h-1 bg-outline-variant rounded-full"></span>
                <span className="text-label-sm font-label-sm text-on-surface-variant font-mono">ISIN: {asset.isin}</span>
              </div>
              <h1 className="text-display-sm font-display-sm text-on-surface">{asset.symbol}</h1>
              <p className="text-headline-sm font-headline-sm text-on-surface-variant mt-xs">{asset.description}</p>
            </div>

            <div className="flex flex-col items-end gap-sm w-full lg:w-auto">
              <div className="flex items-center gap-md">
                <span className="text-headline-lg font-headline-lg text-on-surface">
                  ${asset.lastPrice.toFixed(2)} <span className="text-body-md font-body-md text-on-surface-variant">/ tonne</span>
                </span>
                <span className={`px-sm py-[4px] rounded text-label-sm font-label-sm flex items-center gap-xs ${
                  asset.changePercent >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}>
                  <span className="material-symbols-outlined text-[14px]">
                    {asset.changePercent >= 0 ? 'trending_up' : 'trending_down'}
                  </span>
                  {asset.changePercent >= 0 ? '+' : ''}{asset.changePercent}% (24h)
                </span>
              </div>
              <div className="flex gap-md w-full lg:w-auto">
                <button className="flex-1 lg:flex-none px-lg py-sm bg-surface-container hover:bg-surface-container-high transition-colors text-on-surface text-label-md font-label-md rounded border border-outline-variant cursor-pointer">
                  VIEW PROSPECTUS
                </button>
                <button 
                  onClick={() => navigate(`/dashboard/trading/${asset.symbol}/order`)}
                  className="flex-1 lg:flex-none px-lg py-sm bg-primary hover:bg-tertiary-container transition-colors text-on-primary text-label-md font-label-md rounded cursor-pointer"
                >
                  PLACE ORDER
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-lg relative">
            <div className="xl:col-span-8 flex flex-col gap-lg">
              
              {/* Pricing History Chart */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded relative overflow-hidden">
                <div className="p-lg border-b border-outline-variant bg-surface">
                  <div className="flex justify-between items-center">
                    <h2 className="text-label-md font-label-md text-on-surface uppercase tracking-widest font-medium">Pricing History</h2>
                    <div className="flex bg-surface-container-low rounded border border-outline-variant p-[2px]">
                      {['1W', '1M', '1Y', 'ALL'].map((range) => (
                        <button 
                          key={range}
                          className={`px-sm py-xs text-label-sm font-label-sm rounded transition-colors cursor-pointer ${
                            range === '1M' ? 'bg-surface border border-outline-variant shadow-sm text-on-surface' : 'text-on-surface-variant hover:text-on-surface'
                          }`}
                        >
                          {range}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="h-64 p-lg relative group">
                  <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                    <defs>
                      <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#191c1d" stopOpacity="0.1"></stop>
                        <stop offset="100%" stopColor="#191c1d" stopOpacity="0"></stop>
                      </linearGradient>
                    </defs>
                    <polyline fill="url(#chartGradient)" points="0,100 0,60 10,55 20,65 30,50 40,45 50,55 60,40 70,30 80,35 90,20 100,10 100,100"></polyline>
                    <polyline fill="none" points="0,60 10,55 20,65 30,50 40,45 50,55 60,40 70,30 80,35 90,20 100,10" stroke="#191c1d" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"></polyline>
                  </svg>
                  <div className="absolute right-lg top-lg bg-surface border border-outline-variant px-sm py-xs rounded text-label-sm font-label-sm shadow-sm pointer-events-none">
                    Spot: ${asset.lastPrice.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Specifications & Liquidity Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                
                {/* Technical Specifications */}
                <div className="bg-surface-container-lowest border border-outline-variant rounded p-lg flex flex-col justify-between">
                  <div>
                    <div className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest mb-md flex items-center gap-sm font-medium">
                      <span className="material-symbols-outlined text-[16px]">science</span> 
                      Technical Specifications
                    </div>
                    <div className="space-y-sm">
                      <div className="flex justify-between items-end border-b border-outline-variant pb-xs">
                        <span className="text-body-md font-body-md text-on-surface-variant">Methodology</span>
                        <span className="text-label-md font-label-md text-on-surface text-right font-mono">{asset.methodology}</span>
                      </div>
                      <div className="flex justify-between items-end border-b border-outline-variant pb-xs">
                        <span className="text-body-md font-body-md text-on-surface-variant">Durability</span>
                        <span className="text-label-md font-label-md text-on-surface text-right">{asset.durability}</span>
                      </div>
                      <div className="flex justify-between items-end border-b border-outline-variant pb-xs">
                        <span className="text-body-md font-body-md text-on-surface-variant">Registry</span>
                        <span className="text-label-md font-label-md text-on-surface text-right">{asset.registry}</span>
                      </div>
                      <div className="flex justify-between items-end border-b border-outline-variant pb-xs">
                        <span className="text-body-md font-body-md text-on-surface-variant">Vintage</span>
                        <span className="text-label-md font-label-md text-on-surface text-right">{asset.vintage}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Market Liquidity */}
                <div className="bg-surface-container-lowest border border-outline-variant rounded p-lg flex flex-col justify-between">
                  <div>
                    <div className="text-label-sm font-label-sm text-on-surface-variant uppercase tracking-widest mb-md flex items-center gap-sm font-medium">
                      <span className="material-symbols-outlined text-[16px]">water_drop</span> 
                      Market Liquidity
                    </div>
                    <div className="mb-md">
                      <div className="flex justify-between text-label-sm font-label-sm text-on-surface-variant mb-xs">
                        <span>Available Supply</span>
                        <span>{asset.availableSupply.toLocaleString()} / {asset.totalSupply.toLocaleString()} tCO2e</span>
                      </div>
                      <div className="w-full bg-surface-container-high h-[4px] rounded-full overflow-hidden">
                        <div className="bg-primary h-full rounded-full" style={{ width: `${progressPercent}%` }}></div>
                      </div>
                    </div>
                    <div className="space-y-sm">
                      <div className="flex justify-between items-end border-b border-outline-variant pb-xs">
                        <span className="text-body-md font-body-md text-on-surface-variant">24h Volume</span>
                        <span className="text-label-md font-label-md text-on-surface text-right">{(asset.volume24h).toLocaleString()} tCO2e</span>
                      </div>
                      <div className="flex justify-between items-end border-b border-outline-variant pb-xs">
                        <span className="text-body-md font-body-md text-on-surface-variant">Bid / Ask</span>
                        <span className="text-label-md font-label-md text-on-surface text-right">
                          ${(asset.lastPrice - 0.05).toFixed(2)} / ${(asset.lastPrice + 0.05).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Right Column: Origin & Verification Timeline */}
            <div className="xl:col-span-4 flex flex-col gap-lg">
              
              {/* Origin Project */}
              <div className="bg-surface border border-outline-variant rounded overflow-hidden">
                <div className="p-lg border-b border-outline-variant bg-surface-container-lowest">
                  <h3 className="text-label-md font-label-md text-on-surface uppercase tracking-widest">Origin Project</h3>
                </div>
                <div 
                  className="bg-cover bg-center w-full h-48 relative border-b border-outline-variant"
                  style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCMcO0v5vpRpDKEhI0JPvnjjFj_Yk8rmA_EPwRZqVWSn9V813Lu93dItmXCgE9IO5RGTaf6pqDUaYyPdBvavQd_ESnoEInbGBaMPoSq3_VMmjhEQfXwG-U_ZEUhD06-DbL9qYNpQjFelWoF3J7Gd1pKoUuddX0nx4969ZEBhKtiw2yz1Gd2zOPXk99ojJuxNdnCUWoQJRNMKcs7ZtCEMyWj_zNDlIxJUOWQWtzAA_mphARTMLgeFZz-jw')` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-tertiary-container/80 to-transparent"></div>
                  <div className="absolute bottom-md left-md">
                    <span className="text-on-tertiary text-body-md font-body-md font-medium">Origin Infrastructure</span>
                    <div className="text-on-tertiary-fixed-variant text-label-sm font-label-sm flex items-center gap-xs mt-xs">
                      <span className="material-symbols-outlined text-[14px]">location_on</span> 
                      {asset.location}
                    </div>
                  </div>
                </div>
                <div className="p-md bg-surface-container-lowest">
                  <p className="text-body-md font-body-md text-on-surface-variant leading-relaxed">
                    {asset.projectDetail}
                  </p>
                  <button className="mt-md text-label-md font-label-md text-primary flex items-center gap-xs hover:underline cursor-pointer">
                    View Full Project Details 
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </button>
                </div>
              </div>

              {/* Verification Ledger */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded p-lg">
                <h3 className="text-label-md font-label-md text-on-surface uppercase tracking-widest mb-md">Verification Ledger</h3>
                <div className="relative border-l border-outline-variant ml-sm space-y-md">
                  <div className="relative pl-md">
                    <div className="absolute left-[-5px] top-1 w-2 h-2 rounded-full bg-primary border-2 border-surface-container-lowest"></div>
                    <div className="text-label-sm font-label-sm text-on-surface-variant mb-[2px]">2023-10-15</div>
                    <div className="text-body-md font-body-md text-on-surface">Third-Party Audit Complete</div>
                    <div className="text-label-sm font-label-sm text-on-surface-variant mt-xs">DNV GL - Assurance Statement ISAE 3410</div>
                  </div>

                  <div className="relative pl-md">
                    <div className="absolute left-[-5px] top-1 w-2 h-2 rounded-full bg-surface border-2 border-outline-variant"></div>
                    <div className="text-label-sm font-label-sm text-on-surface-variant mb-[2px]">2023-09-01</div>
                    <div className="text-body-md font-body-md text-on-surface">Injection Verification</div>
                    <div className="text-label-sm font-label-sm text-on-surface-variant mt-xs">Carbfix Site C - Batch #892</div>
                  </div>

                  <div className="relative pl-md">
                    <div className="absolute left-[-5px] top-1 w-2 h-2 rounded-full bg-surface border-2 border-outline-variant"></div>
                    <div className="text-label-sm font-label-sm text-on-surface-variant mb-[2px]">2023-08-12</div>
                    <div className="text-body-md font-body-md text-on-surface">Capture Measurement Logs Submitted</div>
                    <div className="text-label-sm font-label-sm text-on-surface-variant mt-xs">Climeworks Plant Operations</div>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
