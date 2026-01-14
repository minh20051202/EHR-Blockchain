import React from "react";
import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { SidebarLayout } from "./components/SidebarLayout";
import LandingPage from "./pages/LandingPage";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorAnalytics from "./pages/DoctorAnalytics";

import History from "./pages/patient/History";
import RecordDetail from "./pages/patient/RecordDetail";

function App() {
  return (
    <Routes>
      {/* Public Routes with Standard Layout */}
      <Route element={<Layout />}>
        <Route path="/" element={<LandingPage />} />
      </Route>

      {/* Authenticated Routes with Sidebar Layout */}
      <Route element={<SidebarLayout />}>
        <Route path="/patient">
          <Route index element={<PatientDashboard />} />{" "}
          {/* This makes /patient render PatientDashboard */}
          <Route path="history" element={<History />} />
          <Route path="records/:recordId" element={<RecordDetail />} />
        </Route>

        <Route path="/doctor" element={<DoctorDashboard />} />
        <Route path="/doctor/analytics" element={<DoctorAnalytics />} />
      </Route>
    </Routes>
  );
}

export default App;
