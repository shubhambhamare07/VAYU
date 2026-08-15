import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import RoleSelection from './pages/RoleSelection';
import OrgSetup from './pages/OrgSetup';
import MissionControl from './pages/MissionControl';
import ExecutiveAnalytics from './pages/ExecutiveAnalytics';
import FacilitySetup from './pages/FacilitySetup';
import Facilities from './pages/Facilities';
import Heatmap from './pages/Heatmap';
import FacilityDetail from './pages/FacilityDetail';
import LiveTelemetry from './pages/LiveTelemetry';
import DigitalTwin from './pages/DigitalTwin';
import AICopilot from './pages/AICopilot';
import Marketplace from './pages/Marketplace';
import CarbonCreditDetail from './pages/CarbonCreditDetail';
import PlaceOrder from './pages/PlaceOrder';
import WalletTreasury from './pages/WalletTreasury';
import Settlement from './pages/Settlement';
import Reports from './pages/Reports';
import ReportPreview from './pages/ReportPreview';
import GovernmentPortal from './pages/GovernmentPortal';
import ComplianceTimeline from './pages/ComplianceTimeline';
import Notifications from './pages/Notifications';
import Organization from './pages/Organization';
import Settings from './pages/Settings';
import VerifierPortal from './pages/VerifierPortal';

// Private Route Helper
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-md">
          <span className="material-symbols-outlined animate-spin text-[32px] text-primary">progress_activity</span>
          <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Syncing Carbon Ledger...</span>
        </div>
      </div>
    );
  }
  
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

// Development module placeholder
function DevelopmentPlaceholder() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-120px)] p-margin">
      <div className="bg-surface-container border border-outline-variant p-lg max-w-md text-center rounded-xl shadow-sm">
        <span className="material-symbols-outlined text-[48px] text-on-surface-variant opacity-75 mb-md">
          construction
        </span>
        <h2 className="font-headline-sm text-headline-sm text-on-background mb-xs">Module Under Construction</h2>
        <p className="font-body-md text-body-md text-on-surface-variant mb-md">
          This system intelligence, operations or marketplace module is currently undergoing regulatory audits and compliance testing.
        </p>
        <button
          onClick={() => window.history.back()}
          className="bg-primary text-on-primary px-lg py-sm rounded font-label-md text-label-md uppercase cursor-pointer"
        >
          Return to Station
        </button>
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />

      {/* Onboarding Pages (Protected) */}
      <Route
        path="/onboarding/role"
        element={
          <PrivateRoute>
            <RoleSelection />
          </PrivateRoute>
        }
      />
      <Route
        path="/onboarding/org"
        element={
          <PrivateRoute>
            <OrgSetup />
          </PrivateRoute>
        }
      />

      {/* Dashboard Modules (Protected) */}
      <Route
        path="/dashboard/mission-control"
        element={
          <PrivateRoute>
            <MissionControl />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/executive-summary"
        element={
          <PrivateRoute>
            <ExecutiveAnalytics />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/heatmap"
        element={
          <PrivateRoute>
            <Heatmap />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/facilities/setup"
        element={
          <PrivateRoute>
            <FacilitySetup />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/facilities/:id"
        element={
          <PrivateRoute>
            <FacilityDetail />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/facilities"
        element={
          <PrivateRoute>
            <Facilities />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/telemetry"
        element={
          <PrivateRoute>
            <LiveTelemetry />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/digital-twin"
        element={
          <PrivateRoute>
            <DigitalTwin />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/ai-copilot"
        element={
          <PrivateRoute>
            <AICopilot />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/trading"
        element={
          <PrivateRoute>
            <Marketplace />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/trading/:symbol"
        element={
          <PrivateRoute>
            <CarbonCreditDetail />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/trading/:symbol/order"
        element={
          <PrivateRoute>
            <PlaceOrder />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/wallet"
        element={
          <PrivateRoute>
            <WalletTreasury />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/blockchain"
        element={
          <PrivateRoute>
            <Settlement />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/reports"
        element={
          <PrivateRoute>
            <Reports />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/reports/:id"
        element={
          <PrivateRoute>
            <ReportPreview />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/government"
        element={
          <PrivateRoute>
            <GovernmentPortal />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/compliance-timeline"
        element={
          <PrivateRoute>
            <ComplianceTimeline />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/notifications"
        element={
          <PrivateRoute>
            <Notifications />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/organization"
        element={
          <PrivateRoute>
            <Organization />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/settings"
        element={
          <PrivateRoute>
            <Settings />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/verifier"
        element={
          <PrivateRoute>
            <VerifierPortal />
          </PrivateRoute>
        }
      />
      
      {/* Fallback under development modules */}
      <Route
        path="/dashboard/*"
        element={
          <PrivateRoute>
            <DevelopmentPlaceholder />
          </PrivateRoute>
        }
      />

      {/* Global Fallback Redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
