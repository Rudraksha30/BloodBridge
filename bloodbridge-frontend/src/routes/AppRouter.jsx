import { BrowserRouter, Routes, Route } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";

import Home from "../pages/public/Home";
import About from "../pages/public/About";
import Contact from "../pages/public/Contact";

import Login from "../pages/auth/Login";
import RegisterChoice from "../pages/auth/RegisterChoice";
import DonorRegistration from "../pages/auth/DonorRegistration";
import HospitalRegistration from "../pages/auth/HospitalRegistration";

import ProtectedRoute from "./ProtectedRoute";

import DonorDashboard from "../pages/donor/DonorDashboard";
import HospitalDashboard from "../pages/hospital/HospitalDashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<RegisterChoice />} />
          <Route path="/register/donor" element={<DonorRegistration />} />
          <Route path="/register/hospital" element={<HospitalRegistration />} />
        </Route>

        {/* Donor protected pages */}
        <Route element={<ProtectedRoute allowedRole="DONOR" />}>
          <Route path="/donor/dashboard" element={<DonorDashboard />} />
        </Route>

        {/* Hospital protected pages */}
        <Route element={<ProtectedRoute allowedRole="HOSPITAL" />}>
          <Route path="/hospital/dashboard" element={<HospitalDashboard />} />
        </Route>

        {/* Admin protected pages */}
        <Route element={<ProtectedRoute allowedRole="ADMIN" />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
