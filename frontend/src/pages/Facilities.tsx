import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

export default function Facilities() {
  const navigate = useNavigate();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState('');

  // Form fields
  const [facilityIdInput, setFacilityIdInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [sectorInput, setSectorInput] = useState('');
  const [baselineInput, setBaselineInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchFacilities = async () => {
    try {
      const data = await api.get('/facilities');
      setFacilities(data);
    } catch (err) {
      console.error('Failed to fetch facilities list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFacilities();

    // Hook up global search
    const handleGlobalSearch = (e: Event) => {
      const query = (e as CustomEvent).detail;
      setSearchFilter(query.toLowerCase());
    };
    window.addEventListener('global-search', handleGlobalSearch);
    return () => {
      window.removeEventListener('global-search', handleGlobalSearch);
    };
  }, []);

  const handleOpenModal = () => {
    setError(null);
    setFacilityIdInput('');
    setNameInput('');
    setLocationInput('');
    setSectorInput('');
    setBaselineInput('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facilityIdInput || !nameInput || !locationInput || !sectorInput || !baselineInput) {
      setError('Please fill in all details.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await api.post('/facilities', {
        facilityId: facilityIdInput.trim().toUpperCase(),
        name: nameInput,
        location: locationInput,
        industrialSector: sectorInput,
        baselineEmissions: parseFloat(baselineInput),
      });

      setIsModalOpen(false);
      fetchFacilities();
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter facilities by global search
  const filteredFacilities = facilities.filter(f => 
    f.name.toLowerCase().includes(searchFilter) || 
    f.facilityId.toLowerCase().includes(searchFilter) ||
    f.type.toLowerCase().includes(searchFilter) ||
    f.location.toLowerCase().includes(searchFilter)
  );

  // Aggregated KPI values
  const activeNodesCount = facilities.filter(f => f.status === 'ACTIVE').length;
  
  const avgEfficiency = facilities.length > 0 
    ? Number((facilities.reduce((acc, f) => acc + f.efficiency, 0) / facilities.length).toFixed(1))
    : 94.2;

  const totalIntensity = facilities.length > 0
    ? Number((facilities.reduce((acc, f) => acc + f.carbonIntensity, 0) / facilities.length).toFixed(2))
    : 1.84;

  const getStatusLabel = (status: string) => {
    if (status === 'ACTIVE') {
      return (
        <div className="px-sm py-[4px] bg-secondary-container text-on-secondary-container rounded border border-outline-variant flex items-center gap-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
          <span className="font-label-sm text-label-sm uppercase tracking-widest">Active</span>
        </div>
      );
    } else {
      return (
        <div className="px-sm py-[4px] bg-surface-container-high text-on-surface-variant rounded border border-outline-variant flex items-center gap-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
          <span className="font-label-sm text-label-sm uppercase tracking-widest">Maintenance</span>
        </div>
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col w-full">
        {/* Header Section */}
        <div className="px-margin pt-xl pb-lg flex justify-between items-end border-b border-outline-variant">
          <div>
            <h1 className="font-display-sm text-display-sm text-on-background mb-xs">Facilities Management</h1>
            <p className="font-body-md text-body-md text-on-surface-variant">Live telemetry and efficiency tracking for registered operational nodes.</p>
          </div>
          <button
            onClick={handleOpenModal}
            className="bg-primary text-on-primary px-lg py-sm rounded flex items-center gap-sm font-label-md text-label-md uppercase tracking-widest hover:bg-surface-tint transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Register Facility
          </button>
        </div>

        {/* Stats Overview */}
        <div className="px-margin py-lg grid grid-cols-4 gap-gutter border-b border-outline-variant bg-surface-container-low">
          <div>
            <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-xs">Total Active Nodes</div>
            <div className="font-headline-lg text-headline-lg text-on-background">{activeNodesCount}</div>
          </div>
          <div>
            <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-xs">Avg Efficiency</div>
            <div className="font-headline-lg text-headline-lg text-on-background">{avgEfficiency}%</div>
          </div>
          <div>
            <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-xs">Total C02 Intensity</div>
            <div className="font-headline-lg text-headline-lg text-on-background">
              {totalIntensity} <span className="text-body-md text-on-surface-variant ml-xs">tCO2e/t</span>
            </div>
          </div>
          <div>
            <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-xs">Network Health</div>
            <div className="flex items-center gap-sm mt-xs">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              <div className="font-body-md text-body-md text-on-background">Optimal</div>
            </div>
          </div>
        </div>

        {/* Facility Grid */}
        <div className="p-margin grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
          {loading ? (
            <div className="col-span-3 p-xl text-center text-body-md text-on-surface-variant font-mono flex items-center justify-center gap-xs">
              <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
              Loading operational nodes...
            </div>
          ) : filteredFacilities.length === 0 ? (
            <div className="col-span-3 p-xl text-center text-body-md text-on-surface-variant font-mono">
              No matching assets registered in this cluster.
            </div>
          ) : (
            filteredFacilities.map((f) => (
              <div key={f.id} onClick={() => navigate(`/dashboard/facilities/${f.id}`)} className="border border-outline-variant bg-surface-container-lowest p-lg hover:bg-surface-container transition-colors group cursor-pointer">
                <div className="flex justify-between items-start mb-lg">
                  <div className="min-w-0">
                    <h3 className="font-headline-sm text-headline-sm text-on-background mb-xs truncate">{f.name}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant truncate">{f.type}</p>
                  </div>
                  {getStatusLabel(f.status)}
                </div>
                <div className="space-y-md mb-xl">
                  <div className="flex justify-between items-center border-b border-outline-variant pb-sm">
                    <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Efficiency</span>
                    <span className="font-label-md text-label-md text-on-background">{f.efficiency}%</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-outline-variant pb-sm">
                    <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Carbon Intensity</span>
                    <span className="font-label-md text-label-md text-on-background">{f.carbonIntensity} tCO2e/t</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-outline-variant pb-sm">
                    <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Last Sync</span>
                    <span className="font-label-md text-label-md text-on-background">
                      {f.status === 'ACTIVE' ? 'Just now' : '4 hrs ago'}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">ID: {f.facilityId}</div>
                  <button className="font-label-md text-label-md text-primary uppercase tracking-widest hover:text-secondary transition-colors group-hover:underline cursor-pointer">
                    View Telemetry
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Register Asset Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-inverse-surface/20 backdrop-blur-sm transition-opacity"
            onClick={handleCloseModal}
          ></div>
          <div className="relative bg-surface-container-lowest border border-outline-variant w-full max-w-[600px] shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)] flex flex-col z-10 rounded">
            <div className="border-b border-outline-variant p-lg flex justify-between items-center bg-surface-bright">
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Asset Registration</h2>
              <button className="text-on-surface-variant hover:text-on-surface cursor-pointer" onClick={handleCloseModal}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="p-lg flex-1 overflow-y-auto max-h-[60vh] flex flex-col gap-lg">
                {error && (
                  <div className="p-md bg-error-container text-on-error-container border border-error/20 text-body-md rounded">
                    {error}
                  </div>
                )}
                
                <div className="flex flex-col gap-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase">Facility Identifier</label>
                  <input
                    required
                    className="font-body-lg text-body-lg text-on-surface bg-surface border border-outline-variant rounded p-sm focus:outline-none focus:border-primary transition-colors placeholder:text-on-surface-variant/50"
                    placeholder="e.g. BL-F01-MAIN"
                    type="text"
                    value={facilityIdInput}
                    onChange={(e) => setFacilityIdInput(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase">Facility Name</label>
                  <input
                    required
                    className="font-body-lg text-body-lg text-on-surface bg-surface border border-outline-variant rounded p-sm focus:outline-none focus:border-primary transition-colors placeholder:text-on-surface-variant/50"
                    placeholder="e.g. Angul Smelter"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase">Geospatial Coordinates / Location</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-outline-variant">
                      location_on
                    </span>
                    <input
                      required
                      className="w-full font-body-lg text-body-lg text-on-surface bg-surface border border-outline-variant rounded p-sm pl-[40px] focus:outline-none focus:border-primary transition-colors placeholder:text-on-surface-variant/50"
                      placeholder="Search region or enter coords..."
                      type="text"
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase">Industrial Sector</label>
                  <div className="relative">
                    <select
                      required
                      className="w-full appearance-none font-body-lg text-body-lg text-on-surface bg-surface border border-outline-variant rounded p-sm pr-lg focus:outline-none focus:border-primary transition-colors cursor-pointer"
                      value={sectorInput}
                      onChange={(e) => setSectorInput(e.target.value)}
                    >
                      <option value="" disabled>Select process domain</option>
                      <option value="steel">Heavy Metallurgy (Steel)</option>
                      <option value="cement">Clinker & Cement</option>
                      <option value="chem">Petrochemicals</option>
                      <option value="grid">Power Generation (Grid)</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-sm top-1/2 -translate-y-1/2 text-outline-variant pointer-events-none">
                      expand_more
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase">
                    Baseline Emission Est. (tCO2e/yr)
                  </label>
                  <input
                    required
                    className="font-label-md text-label-md text-on-surface bg-surface border border-outline-variant rounded p-sm focus:outline-none focus:border-primary transition-colors placeholder:text-on-surface-variant/50"
                    placeholder="0.00"
                    type="number"
                    value={baselineInput}
                    onChange={(e) => setBaselineInput(e.target.value)}
                  />
                </div>
              </div>
              <div className="border-t border-outline-variant p-lg flex justify-end gap-md bg-surface-bright">
                <button
                  type="button"
                  className="bg-transparent text-on-surface font-label-md text-label-md px-md py-sm rounded hover:bg-surface-container-low transition-colors cursor-pointer"
                  onClick={handleCloseModal}
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-primary text-on-primary font-label-md text-label-md px-md py-sm rounded border border-primary hover:bg-surface-bright hover:text-primary transition-colors cursor-pointer disabled:opacity-75"
                >
                  {isSubmitting ? 'REGISTRATION IN PROGRESS...' : 'REGISTER ASSET'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
