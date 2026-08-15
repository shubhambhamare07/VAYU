import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function OrgSetup() {
  const navigate = useNavigate();
  const { updateOrg } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form fields state
  const [entityName, setEntityName] = useState('');
  const [tradingName, setTradingName] = useState('');
  const [gstin, setGstin] = useState('');
  const [industry, setIndustry] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [country, setCountry] = useState('IN');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entityName || !gstin || !industry || !addressLine1 || !city || !state || !zip || !country) {
      setError('Please fill in all mandatory fields (*).');
      return;
    }

    // Force GSTIN uppercase
    const cleanGstin = gstin.trim().toUpperCase();

    setError(null);
    setIsSubmitting(true);

    try {
      await updateOrg({
        entityName,
        tradingName: tradingName || null,
        gstin: cleanGstin,
        industry,
        addressLine1,
        addressLine2: addressLine2 || null,
        city,
        state,
        zip,
        country,
      });

      // Navigate to facility setup as next onboarding step, or straight to dashboard if completed
      // The design says Onboarding // 04 - Organization Setup - Step 1 of 2. 
      // After this, it takes them to Facility Setup (Step 2 of 3 in Dashboard Topology Setup, or they can view dashboard).
      // Let's go to Dashboard / Mission Control, which serves as their central station, 
      // or to Facility Setup (/dashboard/facilities/setup) since that is the logical onboarding continuation.
      // Let's redirect to `/dashboard/facilities/setup` so they can register their first asset!
      navigate('/dashboard/facilities/setup');
    } catch (err: any) {
      setError(err.message || 'Failed to register organization profile.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col w-full relative min-h-screen bg-background">
      {/* Progress Indicator */}
      <div className="sticky top-0 z-10 w-full bg-background/95 backdrop-blur py-lg px-margin border-b border-surface-variant flex items-center justify-between">
        <div className="flex flex-col gap-xs">
          <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Onboarding // 04</span>
          <h1 className="font-headline-sm text-headline-sm text-on-surface">Organization Setup</h1>
        </div>
        <div className="flex items-center gap-md w-1/3 max-w-sm">
          <div className="flex-1 h-1 bg-surface-variant rounded-full overflow-hidden relative">
            <div className="absolute top-0 left-0 h-full w-1/2 bg-primary transition-all duration-500 ease-out"></div>
          </div>
          <span className="font-label-md text-label-md text-primary whitespace-nowrap">Step 1 of 2</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full max-w-4xl mx-auto px-margin py-xxl">
        {/* Header */}
        <div className="mb-xl">
          <h2 className="font-display-sm text-display-sm text-on-surface mb-unit">Legal Entity Profile</h2>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
            Provide your registered corporate details. This information ensures compliance and accurate reporting across your carbon intelligence dashboard.
          </p>
        </div>

        {error && (
          <div className="mb-md p-md bg-error-container text-on-error-container border border-error/20 text-body-md rounded">
            {error}
          </div>
        )}

        {/* Form Sections */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-xl">
          {/* Section 1: Core Details */}
          <div className="bg-surface-container-lowest p-lg rounded-xl border border-surface-variant shadow-sm transition-shadow hover:shadow-md">
            <div className="mb-lg border-b border-surface-variant pb-md flex items-center gap-sm">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">corporate_fare</span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">Corporate Identity</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="entityName">
                  Registered Entity Name *
                </label>
                <input
                  required
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md px-md py-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors"
                  id="entityName"
                  placeholder="e.g. Acme Corporation Pvt. Ltd."
                  type="text"
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="tradingName">
                  Trading Name (Optional)
                </label>
                <input
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md px-md py-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors"
                  id="tradingName"
                  placeholder="e.g. Acme"
                  type="text"
                  value={tradingName}
                  onChange={(e) => setTradingName(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="gstn">
                  GSTIN / Tax ID *
                </label>
                <input
                  required
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md px-md py-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors uppercase"
                  id="gstn"
                  placeholder="22AAAAA0000A1Z5"
                  type="text"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="industry">
                  Primary Industry Sector *
                </label>
                <div className="relative">
                  <select
                    required
                    className="appearance-none w-full bg-surface-container-lowest border border-outline-variant rounded-md px-md py-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors pr-lg"
                    id="industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                  >
                    <option value="" disabled>Select an industry...</option>
                    <option value="manufacturing">Manufacturing</option>
                    <option value="technology">Technology & IT</option>
                    <option value="logistics">Logistics & Supply Chain</option>
                    <option value="energy">Energy & Utilities</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Address */}
          <div className="bg-surface-container-lowest p-lg rounded-xl border border-surface-variant shadow-sm transition-shadow hover:shadow-md">
            <div className="mb-lg border-b border-surface-variant pb-md flex items-center gap-sm">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">location_on</span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">Registered Address</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
              <div className="flex flex-col gap-xs md:col-span-2">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="address1">
                  Address Line 1 *
                </label>
                <input
                  required
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md px-md py-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors"
                  id="address1"
                  placeholder="Building/Floor, Street Name"
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-xs md:col-span-2">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="address2">
                  Address Line 2 (Optional)
                </label>
                <input
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md px-md py-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors"
                  id="address2"
                  placeholder="Suite, Unit, Building, etc."
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="city">
                  City *
                </label>
                <input
                  required
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md px-md py-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors"
                  id="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="state">
                  State / Province *
                </label>
                <div className="relative">
                  <select
                    required
                    className="appearance-none w-full bg-surface-container-lowest border border-outline-variant rounded-md px-md py-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors pr-lg"
                    id="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  >
                    <option value="" disabled>Select state...</option>
                    <option value="MH">Maharashtra</option>
                    <option value="KA">Karnataka</option>
                    <option value="DL">Delhi</option>
                    <option value="TN">Tamil Nadu</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="zip">
                  Postal Code / PIN *
                </label>
                <input
                  required
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-md px-md py-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors uppercase"
                  id="zip"
                  type="text"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-md text-label-md text-on-surface" htmlFor="country">
                  Country *
                </label>
                <div className="relative">
                  <select
                    required
                    className="appearance-none w-full bg-surface-container-lowest border border-outline-variant rounded-md px-md py-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors pr-lg"
                    id="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  >
                    <option value="IN">India</option>
                    <option value="SG">Singapore</option>
                    <option value="US">United States</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-md top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Area */}
          <div className="mt-lg flex items-center justify-end gap-md">
            <button
              className="px-lg py-sm font-label-md text-label-md text-on-surface border border-outline-variant rounded-md hover:bg-surface-container transition-colors focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              type="button"
            >
              Save Draft
            </button>
            <button
              className="px-lg py-sm font-label-md text-label-md text-on-primary bg-primary rounded-md flex items-center gap-xs hover:bg-on-surface-variant transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer disabled:opacity-75"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span>Continue to Primary Contact</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Decorative Map Background (Subtle) */}
        <div
          className="absolute bottom-0 right-0 w-[40vw] h-[409px] opacity-10 pointer-events-none mix-blend-multiply rounded-tl-full overflow-hidden z-[-1]"
          style={{
            backgroundImage:
              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCP_q1_OzfU66rl8v3v_KuVf3d9u-2H-W7IFjdwWHHkSd2W8UvW2V2NtGGKIqWt-Y1f4ochptsxfoEKzQzANupftjWfX_Op6AO8X6as5F_oH2P8nfEau4nleM0SCha7z_omGUJB0_9j2Gvk-844_FKd-_H5XSqKk2gFRBHjV20g1bFxL9WnGUStWQb9iQzd36KLNUhJ5OeJvuNUJF9s7SGkL6sigj74KI-ziDPBurU_vft6p6ciOCXw4Q')",
          }}
        ></div>
      </div>
    </div>
  );
}
