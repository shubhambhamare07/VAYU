import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await login(email, password);
      // Upon login, AuthProvider updates local state.
      // We will perform a brief fetch verify and route according to step in a timeout or handle here.
      // Let's redirect dynamically based on what auth session returns.
      // Standard flow: checks state
      const token = localStorage.getItem('vayu_token');
      if (token) {
        // Quick session profile check to see where they are
        const response = await fetch('http://localhost:5000/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        }).then(res => res.json());

        if (response.user) {
          const step = response.user.onboardingStep;
          if (step === 'ROLE_SELECTION') {
            navigate('/onboarding/role');
          } else if (step === 'ORG_SETUP') {
            navigate('/onboarding/org');
          } else {
            navigate('/dashboard/mission-control');
          }
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background w-full">
      <div className="w-full max-w-[1024px] mx-auto grid grid-cols-1 lg:grid-cols-2 bg-surface-container-lowest border border-outline-variant">
        {/* Left Column: Form */}
        <div className="flex flex-col justify-center p-xl lg:p-xxl">
          {/* Brand / Logo */}
          <div className="mb-xxl flex items-center gap-sm">
            <svg
              className="w-6 h-6 text-primary"
              fill="none"
              stroke="currentColor"
              strokeLinecap="square"
              strokeLinejoin="miter"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M12 3v18M3 12h18M6 6l12 12M6 18L18 6" />
            </svg>
            <span className="font-display-sm text-display-sm text-primary uppercase tracking-tighter">Vayu</span>
          </div>

          {/* Header */}
          <h1 className="font-headline-lg text-headline-lg text-on-surface mb-xs">Sign in</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mb-margin">
            Enter your credentials to access the carbon intelligence platform.
          </p>

          {error && (
            <div className="mb-md p-md bg-error-container text-on-error-container border border-error/20 text-body-md rounded">
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
            <div className="flex flex-col gap-sm relative group">
              <label className="font-label-md text-label-md text-on-surface uppercase tracking-widest group-focus-within:text-primary transition-colors">
                Email Address
              </label>
              <input
                className="w-full h-[48px] px-md py-sm bg-surface-container-lowest border border-outline-variant rounded focus:border-primary focus:outline-none transition-colors font-body-md text-body-md text-on-surface placeholder:text-outline"
                placeholder="name@organization.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-sm relative group">
              <div className="flex justify-between items-center">
                <label className="font-label-md text-label-md text-on-surface uppercase tracking-widest group-focus-within:text-primary transition-colors">
                  Password
                </label>
              </div>
              <input
                className="w-full h-[48px] px-md py-sm bg-surface-container-lowest border border-outline-variant rounded focus:border-primary focus:outline-none transition-colors font-body-md text-body-md text-on-surface placeholder:text-outline"
                placeholder="••••••••"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              className="mt-xs h-[48px] w-full bg-primary hover:bg-inverse-surface text-on-primary font-label-md text-label-md uppercase tracking-widest rounded transition-all duration-300 flex items-center justify-center gap-sm cursor-pointer disabled:opacity-75"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </>
              )}
            </button>
          </form>

          {/* Footer Actions */}
          <div className="mt-xl pt-lg border-t border-surface-variant">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-sm">
              <a className="font-label-md text-label-md text-secondary hover:text-primary transition-colors" href="#">
                Forgot password?
              </a>
              <p className="font-body-md text-body-md text-on-surface-variant">
                New to VAYU?{' '}
                <a className="text-primary hover:underline font-label-md text-label-md uppercase tracking-widest ml-xs" href="#">
                  Request Access
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Visual */}
        <div
          className="hidden lg:block relative bg-surface-container border-l border-surface-variant h-full min-h-[640px] bg-cover bg-center overflow-hidden group"
          style={{
            backgroundImage:
              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuA8Tg0Y2fp3ceSBTt3dvoT2O2J1jv9m8bIl5ZZz2whfhkdwRjtnBGBPlVpADGcKIw2kbNyy7Vpfm5YrGwwezyxLM8gfJh_4XjAyJyoG7hCXRLH0Qtst-BiVZpcrBjL0iDomAPEbcs386ddeWBxdMlmDr9KJgQ6ooXaLNLthNKHV0syggqJxLILX5cnZEErM4HEfQ1XJnf16ESVlZLOO68mUFMpwrZKxDEh_qjE3reGbDBfsKjlidqYPqA')",
          }}
        >
          {/* Subtle internal gradient to ensure text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/20 to-transparent flex flex-col justify-end p-xl transition-opacity duration-700">
            <div className="flex items-center gap-sm mb-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]"></span>
              </span>
              <p className="font-label-md text-label-md text-on-primary uppercase tracking-widest opacity-90">System Status</p>
            </div>
            <p className="font-headline-sm text-headline-sm text-on-primary max-w-[80%]">
              Global satellite ingestion active. Data integrity verified across all enterprise nodes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
