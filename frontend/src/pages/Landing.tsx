import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleEnterPlatform = () => {
    if (user) {
      if (user.onboardingStep === 'ROLE_SELECTION') {
        navigate('/onboarding/role');
      } else if (user.onboardingStep === 'ORG_SETUP') {
        navigate('/onboarding/org');
      } else {
        navigate('/dashboard/mission-control');
      }
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="flex flex-col w-full text-tertiary min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative w-full h-[90vh] flex flex-col justify-center px-margin bg-surface-container-lowest border-b border-outline-variant overflow-hidden">
        <div className="absolute top-0 right-0 w-[40vw] h-[40vw] translate-x-1/4 -translate-y-1/4 rounded-full bg-primary-fixed/30 blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[30vw] h-[30vw] -translate-x-1/4 translate-y-1/4 rounded-full bg-secondary-fixed/20 blur-[100px] pointer-events-none"></div>
        <div className="max-w-[1440px] mx-auto w-full grid grid-cols-12 gap-gutter relative z-10">
          <div className="col-span-12 md:col-span-8 flex flex-col justify-center">
            <img
              alt="VAYU Carbon Intelligence Logo"
              className="h-16 w-16 mb-xl object-contain grayscale mix-blend-multiply"
              src="https://lh3.googleusercontent.com/aida/AP1WRLsK8b29xErePLGb1-XN9CyHXjqsg2xsm1vQn8tMKdtXZkptc-8YoqdCfVF7AtEtjXA-dmQay3riNemzdlxE2LN7uRH99rhbZzpN1kv96k3q94ExaBtmcIeUplwaq-_9b8tFT6D408SOb_cXylWqI2KHyx6hggXDRQ_dJfDE3ox8Mv3AvYWDEN8yZDsqVrkzXFt6P0_nBu2XhzYwUwuh5DdNlfKyQaMifRH3fmrmqq7ULLcWl-gQttkwEU4-"
            />
            <h1 className="font-display-lg text-tertiary mb-md uppercase tracking-tight max-w-3xl">
              The Operating System for India's National Carbon Market.
            </h1>
            <p className="font-body-lg text-on-surface-variant max-w-2xl mb-xl">
              Institutional-grade infrastructure for monitoring, reporting, and verifying carbon assets. Designed for unparalleled precision and absolute data integrity.
            </p>
            <div className="flex items-center gap-md">
              <button
                onClick={handleEnterPlatform}
                className="bg-tertiary text-on-tertiary font-label-md uppercase px-8 py-4 hover:bg-on-tertiary-fixed-variant transition-colors flex items-center gap-xs rounded cursor-pointer"
              >
                Enter Platform <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
              <button className="border border-outline-variant text-tertiary font-label-md uppercase px-8 py-4 hover:bg-surface transition-colors rounded cursor-pointer">
                Documentation
              </button>
            </div>
          </div>
          <div className="hidden md:flex col-span-4 items-center justify-end relative">
            <div className="w-full aspect-[3/4] border border-outline-variant p-md bg-surface-container-lowest relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-surface to-surface-container-lowest opacity-50 pointer-events-none"></div>
              <div className="h-full w-full border border-outline-variant flex flex-col justify-between p-lg relative overflow-hidden">
                <svg
                  className="absolute -right-16 -top-16 w-64 h-64 text-outline-variant/20 group-hover:rotate-45 transition-transform duration-700"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.5"
                  viewBox="0 0 100 100"
                >
                  <circle cx="50" cy="50" r="40" />
                  <circle cx="50" cy="50" r="30" />
                  <circle cx="50" cy="50" r="20" />
                  <line x1="10" x2="90" y1="50" y2="50" />
                  <line x1="50" x2="50" y1="10" y2="90" />
                </svg>
                <div className="font-label-md text-tertiary uppercase tracking-widest text-xs">VAYU-OS v2.4</div>
                <div>
                  <div className="font-display-sm text-tertiary mb-xs">84.2M</div>
                  <div className="font-body-md text-on-surface-variant">Metric Tons Managed</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision Section */}
      <section className="py-[120px] px-margin bg-surface max-w-[1440px] mx-auto w-full">
        <div className="grid grid-cols-12 gap-gutter">
          <div className="col-span-12 md:col-span-4 mb-xl md:mb-0">
            <div className="font-label-md text-tertiary uppercase tracking-widest mb-md flex items-center gap-sm">
              <span className="w-2 h-2 bg-tertiary rounded-full inline-block"></span> Vision
            </div>
            <h2 className="font-headline-lg text-tertiary">Architecting trust in the environmental economy.</h2>
          </div>
          <div className="col-span-12 md:col-span-7 md:col-start-6">
            <p className="font-body-lg text-on-surface-variant mb-xl leading-relaxed">
              The transition to a net-zero economy requires verifiable truth. VAYU provides the institutional plumbing necessary to quantify, trade, and retire carbon assets with absolute certainty. We replace fragmented spreadsheets with a unified, cryptographically secure ledger.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg mt-xl">
              <div className="border border-outline-variant bg-surface-container-lowest p-lg hover:bg-surface-container transition-colors rounded">
                <span className="material-symbols-outlined text-tertiary mb-md text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  account_balance
                </span>
                <h3 className="font-headline-sm text-tertiary mb-sm">Institutional Grade</h3>
                <p className="font-body-md text-on-surface-variant">Built to the exact standards of tier-one financial institutions and regulatory bodies.</p>
              </div>
              <div className="border border-outline-variant bg-surface-container-lowest p-lg hover:bg-surface-container transition-colors rounded">
                <span className="material-symbols-outlined text-tertiary mb-md text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  database
                </span>
                <h3 className="font-headline-sm text-tertiary mb-sm">Immutable Ledger</h3>
                <p className="font-body-md text-on-surface-variant">Cryptographic verification ensures every metric ton is accounted for and double-counting is impossible.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="py-[120px] px-margin bg-tertiary text-on-tertiary w-full border-y border-outline-variant/30">
        <div className="max-w-[1440px] mx-auto w-full grid grid-cols-12 gap-gutter relative">
          <div className="col-span-12 md:col-span-5 flex flex-col justify-center">
            <div className="font-label-md text-outline-variant uppercase tracking-widest mb-md flex items-center gap-sm">
              <span className="w-2 h-2 bg-on-tertiary rounded-full inline-block"></span> Platform Capabilities
            </div>
            <h2 className="font-display-sm text-on-tertiary mb-lg">Unified Intelligence for the Carbon Lifecycle</h2>
            <div className="flex flex-col gap-md">
              <div className="border border-outline-variant/30 p-md flex items-start gap-md hover:border-on-tertiary/50 transition-colors group cursor-pointer rounded">
                <div className="font-label-md text-on-tertiary/50 group-hover:text-on-tertiary transition-colors pt-1">01</div>
                <div>
                  <h4 className="font-headline-sm text-on-tertiary mb-xs">MRV Automation</h4>
                  <p className="font-body-md text-outline-variant group-hover:text-on-tertiary/80 transition-colors">Direct API integrations with IoT sensors and satellite data for continuous monitoring.</p>
                </div>
              </div>
              <div className="border border-outline-variant/30 p-md flex items-start gap-md hover:border-on-tertiary/50 transition-colors group cursor-pointer rounded">
                <div className="font-label-md text-on-tertiary/50 group-hover:text-on-tertiary transition-colors pt-1">02</div>
                <div>
                  <h4 className="font-headline-sm text-on-tertiary mb-xs">Registry Integration</h4>
                  <p className="font-body-md text-outline-variant group-hover:text-on-tertiary/80 transition-colors">Seamless synchronization with the National Registry and global standards.</p>
                </div>
              </div>
              <div className="border border-outline-variant/30 p-md flex items-start gap-md hover:border-on-tertiary/50 transition-colors group cursor-pointer rounded">
                <div className="font-label-md text-on-tertiary/50 group-hover:text-on-tertiary transition-colors pt-1">03</div>
                <div>
                  <h4 className="font-headline-sm text-on-tertiary mb-xs">Asset Tokenization</h4>
                  <p className="font-body-md text-outline-variant group-hover:text-on-tertiary/80 transition-colors">Convert verified credits into liquid digital assets for market trading.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="col-span-12 md:col-span-6 md:col-start-7 mt-xl md:mt-0">
            <div className="w-full h-full min-h-[400px] border border-outline-variant/30 bg-tertiary-container relative p-lg flex flex-col rounded">
              <div className="flex justify-between items-center border-b border-outline-variant/30 pb-sm mb-lg">
                <span className="font-label-md text-on-tertiary/70 uppercase">Live Metrics</span>
                <div className="flex gap-2">
                  <div className="w-2 h-2 rounded-full bg-error"></div>
                  <div className="w-2 h-2 rounded-full bg-outline-variant"></div>
                  <div className="w-2 h-2 rounded-full bg-outline-variant"></div>
                </div>
              </div>
              <div className="flex-grow flex flex-col gap-lg">
                <div className="flex items-end gap-md border-b border-outline-variant/30 pb-sm">
                  <div className="w-1/4 h-16 bg-on-tertiary/20"></div>
                  <div className="w-1/4 h-32 bg-on-tertiary/40"></div>
                  <div className="w-1/4 h-24 bg-on-tertiary/60"></div>
                  <div className="w-1/4 h-40 bg-on-tertiary"></div>
                </div>
                <div className="grid grid-cols-2 gap-md">
                  <div>
                    <div className="font-label-md text-on-tertiary/50 mb-xs uppercase">Volume (24H)</div>
                    <div className="font-headline-sm text-on-tertiary font-mono">12,450 tCO2e</div>
                  </div>
                  <div>
                    <div className="font-label-md text-on-tertiary/50 mb-xs uppercase">Network Status</div>
                    <div className="font-headline-sm text-primary-fixed flex items-center gap-xs">
                      <span className="w-2 h-2 bg-primary-fixed rounded-full animate-pulse"></span> Optimal
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-[120px] px-margin bg-surface-container-lowest max-w-[1440px] mx-auto w-full border-t border-outline-variant">
        <div className="grid grid-cols-12 gap-gutter text-center">
          <div className="col-span-12 md:col-span-8 md:col-start-3">
            <img
              alt="VAYU Carbon Intelligence Logo"
              className="h-12 w-12 mx-auto mb-lg object-contain grayscale opacity-50 mix-blend-multiply"
              src="https://lh3.googleusercontent.com/aida/AP1WRLsK8b29xErePLGb1-XN9CyHXjqsg2xsm1vQn8tMKdtXZkptc-8YoqdCfVF7AtEtjXA-dmQay3riNemzdlxE2LN7uRH99rhbZzpN1kv96k3q94ExaBtmcIeUplwaq-_9b8tFT6D408SOb_cXylWqI2KHyx6hggXDRQ_dJfDE3ox8Mv3AvYWDEN8yZDsqVrkzXFt6P0_nBu2XhzYwUwuh5DdNlfKyQaMifRH3fmrmqq7ULLcWl-gQttkwEU4-"
            />
            <h2 className="font-display-sm text-tertiary mb-lg">Ready to deploy VAYU?</h2>
            <p className="font-body-lg text-on-surface-variant mb-xl max-w-2xl mx-auto">
              Join the leading enterprises and project developers building the future of India's carbon markets.
            </p>
            <div className="flex items-center justify-center gap-md">
              <button
                onClick={handleEnterPlatform}
                className="bg-tertiary text-on-tertiary font-label-md uppercase px-8 py-4 hover:bg-on-tertiary-fixed-variant transition-colors rounded cursor-pointer"
              >
                Request Access
              </button>
              <button className="border border-outline-variant text-tertiary font-label-md uppercase px-8 py-4 hover:bg-surface transition-colors rounded cursor-pointer">
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
