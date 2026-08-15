import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RoleSelection() {
  const navigate = useNavigate();
  const { updateRole } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRoleSelect = async (roleName: string) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);

    try {
      await updateRole(roleName);
      navigate('/onboarding/org');
    } catch (err: any) {
      setError(err.message || 'Failed to select role.');
      setIsSubmitting(false);
    }
  };

  const roles = [
    {
      name: 'Obligated Entity',
      icon: 'factory',
      desc: 'Organizations mandated to surrender carbon credits against their emissions baseline under regulatory compliance frameworks.',
    },
    {
      name: 'Project Developer',
      icon: 'solar_power',
      desc: 'Entities implementing GHG reduction or removal projects to generate verified carbon units for the open market.',
    },
    {
      name: 'Verifier',
      icon: 'fact_check',
      desc: 'Accredited third-party bodies responsible for auditing project design documents and verifying monitoring reports.',
    },
    {
      name: 'Government Authority',
      icon: 'account_balance',
      desc: 'State and central regulatory bodies overseeing registry operations, market stability, and international climate commitments.',
    },
  ];

  return (
    <div className="flex items-center justify-center min-h-screen bg-background w-full">
      <div className="max-w-5xl mx-auto w-full px-margin py-xxl">
        <div className="flex flex-col gap-sm mb-xxl max-w-2xl">
          <h1 className="font-display-sm text-display-sm text-on-surface">Select your organizational role</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant">
            Choose the primary role that best describes your entity's function within the carbon intelligence registry. This determines your initial compliance requirements and dashboard configuration.
          </p>
        </div>

        {error && (
          <div className="mb-md p-md bg-error-container text-on-error-container border border-error/20 text-body-md rounded">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
          {roles.map((role) => (
            <button
              key={role.name}
              onClick={() => handleRoleSelect(role.name)}
              className="text-left group flex flex-col justify-between border border-outline-variant rounded p-xl min-h-[200px] hover:bg-surface-container transition-colors focus:outline-none focus:border-primary cursor-pointer disabled:opacity-50"
              disabled={isSubmitting}
            >
              <div className="flex items-start justify-between w-full mb-xl">
                <span className="material-symbols-outlined text-primary text-[32px]">{role.icon}</span>
                <span className="material-symbols-outlined text-outline-variant group-hover:text-primary transition-colors">
                  arrow_forward
                </span>
              </div>
              <div className="flex flex-col gap-sm">
                <h2 className="font-headline-sm text-headline-sm text-on-surface">{role.name}</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">{role.desc}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-xxl flex justify-between items-center border-t border-outline-variant pt-lg">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Step 01 / 03</p>
          <button className="font-label-md text-label-md text-on-surface-variant hover:text-primary uppercase tracking-widest transition-colors flex items-center gap-xs cursor-pointer">
            <span className="material-symbols-outlined text-[16px]">help</span>
            Need help selecting a role?
          </button>
        </div>
      </div>
    </div>
  );
}
