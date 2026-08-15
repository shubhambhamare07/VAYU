import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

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

export default function FacilitySetup() {
  const navigate = useNavigate();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      console.error('Failed to fetch onboarding facilities:', err);
    }
  };

  useEffect(() => {
    fetchFacilities();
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

  const handleCompleteSetup = () => {
    // Navigate straight to dashboard
    navigate('/dashboard/mission-control');
  };

  // Build the 4-slot list dynamically
  const slots: any[] = [];
  
  // 1. Add existing registered facilities
  facilities.forEach((f) => {
    slots.push({ type: 'facility', data: f });
  });

  // 2. Add the REGISTER ASSET button slot if we have fewer than 4 items
  if (slots.length < 4) {
    slots.push({ type: 'trigger' });
  }

  // 3. Add static empty slots to pad up to exactly 4 items
  let placeholderNum = slots.length + 1;
  while (slots.length < 4) {
    slots.push({ type: 'empty', num: placeholderNum });
    placeholderNum++;
  }

  return (
    <div className="flex flex-col w-full h-full max-w-[1440px] mx-auto p-margin min-h-screen bg-background justify-between">
      {/* Header */}
      <div className="flex justify-between items-end mb-xxl">
        <div>
          <h1 className="font-display-sm text-display-sm text-on-surface mb-unit">Facility Topology</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
            Register physical assets to begin continuous telemetry capture. Topology maps define operational boundaries for carbon ledgering.
          </p>
        </div>
        <button
          onClick={handleOpenModal}
          className="bg-primary text-on-primary font-label-md text-label-md px-md py-sm rounded border border-primary hover:bg-surface-bright hover:text-primary transition-colors flex items-center gap-xs cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          ADD FACILITY
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter mb-xxl flex-grow items-start">
        {slots.map((slot) => {
          if (slot.type === 'facility' && slot.data) {
            const f = slot.data;
            return (
              <div
                key={f.id}
                className="h-64 border border-outline-variant bg-surface-container-lowest rounded p-lg flex flex-col justify-between hover:bg-surface-container transition-colors group relative"
              >
                <div className="flex justify-between items-start mb-sm">
                  <div className="min-w-0">
                    <h3 className="font-headline-sm text-headline-sm text-on-background truncate mb-[2px]">{f.name}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant truncate">{f.type}</p>
                  </div>
                  <div className="px-sm py-[4px] bg-secondary-container text-on-secondary-container rounded border border-outline-variant flex items-center gap-xs shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="font-label-sm text-label-sm uppercase tracking-widest">Active</span>
                  </div>
                </div>
                <div className="space-y-1 text-sm border-t border-b border-outline-variant/30 py-sm">
                  <div className="flex justify-between font-mono">
                    <span className="text-on-surface-variant uppercase text-[10px]">Eff</span>
                    <span className="text-on-background font-medium">{f.efficiency}%</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-on-surface-variant uppercase text-[10px]">Intensity</span>
                    <span className="text-on-background font-medium">{f.carbonIntensity}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-on-surface-variant uppercase text-[10px]">Location</span>
                    <span className="text-on-background font-medium truncate max-w-[120px]">{f.location}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center text-[10px] font-mono text-on-surface-variant uppercase pt-xs">
                  <span>ID: {f.facilityId}</span>
                  <span className="text-primary font-medium tracking-wide">Topology Set</span>
                </div>
              </div>
            );
          } else if (slot.type === 'trigger') {
            return (
              <div
                key="trigger"
                onClick={handleOpenModal}
                className="h-64 border border-outline-variant bg-surface rounded flex flex-col items-center justify-center cursor-pointer hover:bg-surface-container-low transition-colors group"
              >
                <div className="w-12 h-12 rounded-full border border-dashed border-outline flex items-center justify-center mb-md group-hover:border-primary transition-colors">
                  <span className="material-symbols-outlined text-outline group-hover:text-primary transition-colors">add</span>
                </div>
                <span className="font-label-md text-label-md text-outline group-hover:text-primary transition-colors">
                  REGISTER ASSET
                </span>
              </div>
            );
          } else {
            return (
              <div
                key={`empty-${slot.num}`}
                className="h-64 border border-dashed border-outline-variant bg-transparent rounded flex items-center justify-center opacity-50"
              >
                <span className="font-label-md text-label-md text-outline-variant">SLOT 0{slot.num}</span>
              </div>
            );
          }
        })}
      </div>

      {/* Footer */}
      <div className="mt-auto border-t border-outline-variant pt-lg flex justify-between items-center bg-background">
        <span className="font-label-md text-label-md text-on-surface-variant">STEP 2 OF 3: TOPOLOGY DEFINITION</span>
        <button
          onClick={handleCompleteSetup}
          disabled={facilities.length === 0}
          className="bg-primary text-on-primary font-label-md text-label-md px-md py-sm rounded border border-outline-variant hover:bg-surface-container-low hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-xs cursor-pointer shadow-sm"
        >
          COMPLETE SETUP
          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
        </button>
      </div>

      {/* Modal */}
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
                  {isSubmitting ? 'COMMITTING...' : 'COMMIT ASSET'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
