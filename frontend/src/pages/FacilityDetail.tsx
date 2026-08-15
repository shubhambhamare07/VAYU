import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';

interface Facility {
  id: string;
  facilityId: string;
  name: string;
  type: string;
  location: string;
  coordinates: string;
  industrialSector: string;
  baselineEmissions: number;
  efficiency: number;
  carbonIntensity: number;
  status: string;
}

export default function FacilityDetail() {
  const { id } = useParams<{ id: string }>();
  const [facility, setFacility] = useState<Facility | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFacilityDetails = async () => {
      try {
        const data = await api.get(`/facilities/${id}`);
        setFacility(data);
      } catch (err: any) {
        console.error('Failed to load facility detail:', err);
        setError(err.message || 'Asset not found');
      } finally {
        setLoading(false);
      }
    };
    fetchFacilityDetails();
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-background">
          <div className="flex flex-col items-center gap-md">
            <span className="material-symbols-outlined animate-spin text-[32px] text-primary">progress_activity</span>
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Syncing Asset Telemetry...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !facility) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-margin">
          <div className="bg-surface-container border border-outline-variant p-lg max-w-md text-center rounded-xl shadow-sm">
            <span className="material-symbols-outlined text-[48px] text-error mb-md">warning</span>
            <h2 className="font-headline-sm text-headline-sm text-on-background mb-xs">Asset Retrieval Failed</h2>
            <p className="font-body-md text-body-md text-on-surface-variant mb-md">{error || 'Asset not registered in this zone.'}</p>
            <Link to="/dashboard/facilities" className="bg-primary text-on-primary px-lg py-sm rounded font-label-md text-label-md uppercase cursor-pointer">
              Back to Facilities
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full">
        <div className="px-margin py-margin max-w-7xl mx-auto w-full flex-1 flex flex-col gap-margin">
          {/* Header Section */}
          <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-lg">
            <div className="flex flex-col gap-xs">
              <div className="flex items-center gap-sm">
                <span className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest bg-surface-container px-sm py-xs rounded-sm border border-outline-variant">
                  Facility ID: {facility.facilityId}
                </span>
                <span className="flex items-center gap-xs text-label-sm font-label-sm text-on-surface-variant bg-surface-container-high px-sm py-[2px] rounded-full border border-outline-variant">
                  <span className={`w-1.5 h-1.5 rounded-full ${facility.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                  {facility.status === 'ACTIVE' ? 'Operational' : 'Maintenance'}
                </span>
              </div>
              <h1 className="text-display-sm font-display-sm text-on-surface mt-sm">{facility.name}</h1>
              <p className="text-body-lg font-body-lg text-on-surface-variant max-w-2xl">
                Primary industrial {facility.industrialSector} facility. Deep-dive analytics on real-time emissions, energy consumption, and compliance tracking.
              </p>
            </div>
            <div className="flex gap-sm">
              <button className="px-md py-sm border border-outline-variant bg-surface rounded-sm hover:bg-surface-container-low transition-colors text-body-md font-body-md text-on-surface flex items-center gap-xs cursor-pointer">
                <span className="material-symbols-outlined text-[18px]">download</span>
                Export Data
              </button>
              <button className="px-md py-sm bg-primary text-on-primary rounded-sm hover:bg-primary/90 transition-colors text-body-md font-body-md flex items-center gap-xs cursor-pointer">
                <span className="material-symbols-outlined text-[18px]">edit</span>
                Edit Details
              </button>
            </div>
          </header>

          {/* Navigation Tabs */}
          <div className="border-b border-outline-variant">
            <nav aria-label="Tabs" className="flex gap-lg -mb-px">
              <span className="border-b-2 border-primary py-sm px-xs text-body-md font-body-md text-on-surface flex items-center gap-xs cursor-pointer">
                <span className="material-symbols-outlined text-[18px]">dashboard</span>
                Overview
              </span>
              <Link to="/dashboard/telemetry" className="border-b-2 border-transparent py-sm px-xs text-body-md font-body-md text-on-surface-variant hover:text-on-surface hover:border-outline-variant transition-colors flex items-center gap-xs">
                <span className="material-symbols-outlined text-[18px]">sensors</span>
                Telemetry
              </Link>
              <Link to="/dashboard/digital-twin" className="border-b-2 border-transparent py-sm px-xs text-body-md font-body-md text-on-surface-variant hover:text-on-surface hover:border-outline-variant transition-colors flex items-center gap-xs">
                <span className="material-symbols-outlined text-[18px]">view_in_ar</span>
                Digital Twin
              </Link>
              <span className="border-b-2 border-transparent py-sm px-xs text-body-md font-body-md text-on-surface-variant opacity-50 flex items-center gap-xs">
                <span className="material-symbols-outlined text-[18px]">verified</span>
                Compliance
              </span>
            </nav>
          </div>

          {/* Main Content Area (Overview Tab) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg">
            {/* Left Column: Metrics & Breakdown */}
            <div className="lg:col-span-8 flex flex-col gap-lg">
              {/* Key Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
                {/* Metric Card 1 */}
                <div className="bg-surface border border-outline-variant rounded-sm p-lg flex flex-col gap-md hover:bg-surface-container-low transition-colors group">
                  <div className="flex justify-between items-start">
                    <span className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest">Scope 1</span>
                    <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">co2</span>
                  </div>
                  <div>
                    <div className="text-headline-lg font-headline-lg text-on-surface">
                      {(facility.baselineEmissions * 0.45 / 1000).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} <span className="text-body-md font-body-md text-on-surface-variant">tCO2e</span>
                    </div>
                    <div className="flex items-center gap-xs mt-xs text-error">
                      <span className="material-symbols-outlined text-[16px]">trending_up</span>
                      <span className="text-label-sm font-label-sm">+2.4% vs last week</span>
                    </div>
                  </div>
                </div>

                {/* Metric Card 2 */}
                <div className="bg-surface border border-outline-variant rounded-sm p-lg flex flex-col gap-md hover:bg-surface-container-low transition-colors group">
                  <div className="flex justify-between items-start">
                    <span className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest">Scope 2</span>
                    <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">bolt</span>
                  </div>
                  <div>
                    <div className="text-headline-lg font-headline-lg text-on-surface">
                      {(facility.baselineEmissions * 0.35 / 1000).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} <span className="text-body-md font-body-md text-on-surface-variant">tCO2e</span>
                    </div>
                    <div className="flex items-center gap-xs mt-xs text-emerald-600">
                      <span className="material-symbols-outlined text-[16px]">trending_down</span>
                      <span className="text-label-sm font-label-sm">-1.1% vs last week</span>
                    </div>
                  </div>
                </div>

                {/* Metric Card 3 */}
                <div className="bg-surface border border-outline-variant rounded-sm p-lg flex flex-col gap-md hover:bg-surface-container-low transition-colors group">
                  <div className="flex justify-between items-start">
                    <span className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest">Scope 3</span>
                    <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">local_shipping</span>
                  </div>
                  <div>
                    <div className="text-headline-lg font-headline-lg text-on-surface">
                      {(facility.baselineEmissions * 0.20 / 1000).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} <span className="text-body-md font-body-md text-on-surface-variant">tCO2e</span>
                    </div>
                    <div className="flex items-center gap-xs mt-xs text-on-surface-variant">
                      <span className="material-symbols-outlined text-[16px]">horizontal_rule</span>
                      <span className="text-label-sm font-label-sm">No change</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chart Section */}
              <div className="bg-surface border border-outline-variant rounded-sm p-lg flex flex-col gap-lg">
                <div className="flex justify-between items-center">
                  <h3 className="text-headline-sm font-headline-sm text-on-surface">Emissions Trajectory</h3>
                  <div className="flex gap-sm">
                    <button className="text-label-sm font-label-sm px-sm py-xs bg-surface-container-low border border-outline-variant rounded-sm cursor-pointer">7D</button>
                    <button className="text-label-sm font-label-sm px-sm py-xs bg-primary text-on-primary rounded-sm cursor-pointer">30D</button>
                    <button className="text-label-sm font-label-sm px-sm py-xs bg-surface-container-low border border-outline-variant rounded-sm cursor-pointer">YTD</button>
                  </div>
                </div>
                <div className="h-64 w-full relative border-l border-b border-outline-variant">
                  {/* Grid Lines */}
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-sm">
                    <div className="w-full border-t border-outline-variant/30 h-0"></div>
                    <div className="w-full border-t border-outline-variant/30 h-0"></div>
                    <div className="w-full border-t border-outline-variant/30 h-0"></div>
                    <div className="w-full border-t border-outline-variant/30 h-0"></div>
                  </div>
                  {/* SVG Chart Lines */}
                  <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                    <path className="text-primary" d="M0,80 Q20,60 40,70 T80,30 T100,10" fill="none" stroke="currentColor" strokeWidth="2"></path>
                    <path className="text-primary/10" d="M0,80 Q20,60 40,70 T80,30 T100,10 L100,100 L0,100 Z" fill="currentColor"></path>
                  </svg>
                  {/* X Axis Labels */}
                  <div className="absolute -bottom-6 left-0 right-0 flex justify-between text-label-sm font-label-sm text-on-surface-variant px-md">
                    <span>Oct 01</span>
                    <span>Oct 15</span>
                    <span>Oct 30</span>
                  </div>
                </div>
                <div className="mt-xs text-body-md font-body-md text-on-surface-variant">
                  Forecast indicates a potential breach of the monthly threshold by Nov 12 if current production rates are maintained.
                </div>
              </div>
            </div>

            {/* Right Column: Context & Alerts */}
            <div className="lg:col-span-4 flex flex-col gap-lg">
              {/* Facility Visual / Map */}
              <div className="bg-surface border border-outline-variant rounded-sm overflow-hidden flex flex-col">
                <div
                  className="h-48 w-full bg-cover bg-center"
                  style={{
                    backgroundImage:
                      "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCTye8ilsyMIzkyhEJwyl5-culeH0XMAY7CoKkigkIsfQ_Uc-VTghuBp-Hoe8vVkCwBN0SlZJTwf5p9umitVp8BwYHE9glZdHDObZxHsZ8ADS8UaZ_hjuZ6BIoz6wjbtnYoWv6OabF5Gmw8V1PK5tjgd9yd9sAi8vK1VIJJuCsM97QWy-XyJtFitw2H7Eg6fHmaUGBMy7wune8ESTcNJHp2OVuDJSXrMQV3zpUv8LjRCf5erjghD6BpgQ')",
                  }}
                ></div>
                <div className="p-md flex flex-col gap-sm">
                  <div className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-on-surface-variant text-[20px]">location_on</span>
                    <span className="text-body-md font-body-md text-on-surface">{facility.location}</span>
                  </div>
                  <div className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-on-surface-variant text-[20px]">domain</span>
                    <span className="text-body-md font-body-md text-on-surface">Type: {facility.type}</span>
                  </div>
                  <div className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-on-surface-variant text-[20px]">group</span>
                    <span className="text-body-md font-body-md text-on-surface">Personnel: 1,420 Active</span>
                  </div>
                </div>
              </div>

              {/* Audit Status */}
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-md flex flex-col gap-sm">
                <div className="flex justify-between items-center mb-xs">
                  <h4 className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest">Audit Status</h4>
                  <span className="px-sm py-[2px] bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-sm text-label-sm font-label-sm uppercase">
                    VERIFIED
                  </span>
                </div>
                <div className="text-body-md font-body-md text-on-surface">
                  Last ISO 14064 verification completed on <strong>Sep 15, 2023</strong> by SGS India.
                </div>
                <a className="text-body-md font-body-md text-primary hover:underline mt-xs" href="#">
                  View full report →
                </a>
              </div>

              {/* Recent Incidents List */}
              <div className="bg-surface border border-outline-variant rounded-sm flex flex-col">
                <div className="px-md py-sm border-b border-outline-variant bg-surface-container-lowest">
                  <h4 className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest">Recent Events</h4>
                </div>
                <ul className="flex flex-col">
                  <li className="px-md py-sm border-b border-outline-variant hover:bg-surface-container-low transition-colors flex items-start gap-md">
                    <div className="mt-xs">
                      <span className="material-symbols-outlined text-error text-[18px]">warning</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-body-md font-body-md text-on-surface">Vent Stack C Filter Degradation</span>
                      <span className="text-label-sm font-label-sm text-on-surface-variant mt-xs">2 hours ago • Automated Alert</span>
                    </div>
                  </li>
                  <li className="px-md py-sm border-b border-outline-variant hover:bg-surface-container-low transition-colors flex items-start gap-md">
                    <div className="mt-xs">
                      <span className="material-symbols-outlined text-amber-600 text-[18px]">info</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-body-md font-body-md text-on-surface">Scheduled Maintenance - Line 2</span>
                      <span className="text-label-sm font-label-sm text-on-surface-variant mt-xs">1 day ago • Ops Team</span>
                    </div>
                  </li>
                  <li className="px-md py-sm hover:bg-surface-container-low transition-colors flex items-start gap-md">
                    <div className="mt-xs">
                      <span className="material-symbols-outlined text-emerald-600 text-[18px]">check_circle</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-body-md font-body-md text-on-surface">Monthly Data Sync Complete</span>
                      <span className="text-label-sm font-label-sm text-on-surface-variant mt-xs">3 days ago • System</span>
                    </div>
                  </li>
                </ul>
                <div className="px-md py-sm border-t border-outline-variant bg-surface-container-lowest text-center">
                  <a className="text-label-md font-label-md text-primary hover:underline" href="#">
                    VIEW ALL LOGS
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
