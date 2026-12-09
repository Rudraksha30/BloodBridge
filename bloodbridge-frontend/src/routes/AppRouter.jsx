import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";

import Home from "../pages/public/Home";
import About from "../pages/public/About";
import Contact from "../pages/public/Contact";

import Login from "../pages/auth/Login";
import RegisterChoice from "../pages/auth/RegisterChoice";
import DonorRegistration from "../pages/auth/DonorRegistration";
import HospitalRegistration from "../pages/auth/HospitalRegistration";
import ForgotPassword from "../pages/auth/ForgotPassword";
import VerifyOtp from "../pages/auth/VerifyOtp";
import ResetPassword from "../pages/auth/ResetPassword";

import ProtectedRoute from "./ProtectedRoute";

import DonorLayout from "../layouts/DonorLayout";
import DonorDashboard from "../pages/donor/DonorDashboard";
import DonorProfile from "../pages/donor/DonorProfile";
import DonorInvitations from "../pages/donor/DonorInvitations";
import DonationHistoryPage from "../pages/donor/DonationHistoryPage";
import ReliabilityPage from "../pages/donor/ReliabilityPage";
import NotificationsPage from "../pages/donor/NotificationsPage";
import AchievementsPage from "../pages/donor/AchievementsPage";

import HospitalLayout from "../layouts/HospitalLayout";
import HospitalDashboard from "../pages/hospital/HospitalDashboard";
import HospitalProfile from "../pages/hospital/HospitalProfile";
import CreateBloodRequestPage from "../pages/hospital/CreateBloodRequestPage";
import MyBloodRequestsPage from "../pages/hospital/MyBloodRequestsPage";

import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminLayout from "../layouts/AdminLayout";
import HospitalVerification from "../pages/admin/HospitalVerification";
import DonorManagement from "../pages/admin/DonorManagement";
import HospitalManagement from "../pages/admin/HospitalManagement";
import DonationMonitoring from "../pages/admin/DonationMonitoring";
import AppealsManagement from "../pages/admin/AppealsManagement";
import AdminNotifications from "../pages/admin/AdminNotifications";
import AdminActivityLog from "../pages/admin/AdminActivityLog";
import AdminProfile from "../pages/admin/AdminProfile";

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          {/* Authentication */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<RegisterChoice />} />
          <Route path="/register/donor" element={<DonorRegistration />} />
          <Route path="/register/hospital" element={<HospitalRegistration />} />

          {/* Forgot Password */}
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        {/* Donor protected pages */}
        <Route element={<ProtectedRoute allowedRole="DONOR" />}>
          <Route path="/donor" element={<DonorLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<DonorDashboard />} />
            <Route path="profile" element={<DonorProfile />} />
            <Route path="invitations" element={<DonorInvitations />} />
            <Route path="donations" element={<DonationHistoryPage />} />
            <Route path="reliability" element={<ReliabilityPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="achievements" element={<AchievementsPage />} />
          </Route>
        </Route>

        {/* Hospital protected pages */}
        <Route element={<ProtectedRoute allowedRole="HOSPITAL" />}>
          <Route path="/hospital" element={<HospitalLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<HospitalDashboard />} />
            <Route path="profile" element={<HospitalProfile />} />
            <Route path="create-request" element={<CreateBloodRequestPage />} />
            <Route path="requests" element={<MyBloodRequestsPage />} />
          </Route>
        </Route>

        {/* Admin protected pages */}
        <Route element={<ProtectedRoute allowedRole="ADMIN" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="hospitals" element={<HospitalVerification />} />
            <Route path="donors" element={<DonorManagement />} />
            <Route
              path="hospital-management"
              element={<HospitalManagement />}
            />
            <Route path="donations" element={<DonationMonitoring />} />
            <Route path="appeals" element={<AppealsManagement />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="activity-logs" element={<AdminActivityLog />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
