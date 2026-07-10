import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Layout from "@/components/Layout";
import LandingPage from "@/components/landing/LandingPage";
import AIAssistant from "@/components/ai/AIAssistant";
import RealTimeAlerts from "@/components/alerts/RealTimeAlerts";
import ReportGenerator from "@/components/reporting/ReportGenerator";
import OverviewPage from "@/pages/Overview";
import MapPage from "@/pages/Map";
import WardDetailPage from "@/pages/WardDetail";
import EnforcementPage from "@/pages/Enforcement";
import ComparePage from "@/pages/Compare";
import HealthOverlayPage from "@/pages/HealthOverlay";
import StoryPage from "@/pages/Story";

export default function App() {
  const location = useLocation();

  return (
    <>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LandingPage />} />
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<OverviewPage />} />
          <Route path="/dashboard/city/:code" element={<OverviewPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/map/:code" element={<MapPage />} />
          <Route path="/ward/:wardId" element={<WardDetailPage />} />
          <Route path="/enforcement" element={<EnforcementPage />} />
          <Route path="/enforcement/:code" element={<EnforcementPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/health" element={<HealthOverlayPage />} />
          <Route path="/health/:code" element={<HealthOverlayPage />} />
          <Route path="/story" element={<StoryPage />} />
          <Route path="/story/:code" element={<StoryPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>

      <AIAssistant />
      <RealTimeAlerts />
      <ReportGenerator />
    </>
  );
}
