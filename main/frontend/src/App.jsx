// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Toast from "./components/Toast.jsx";

import Landing from "./pages/landing.jsx";
// import Home from "./pages/home.jsx";
// import UserProfile from "./pages/user_profile.jsx";
// import Chat from "./pages/chat.jsx";
import AdminReportDashboard from "./pages/admin-reports.jsx";
import AdminUserDashboard from "./pages/admin-user.jsx";
// import Guest from "./pages/guest.jsx";
// import PublicAPI from "./pages/public-api.jsx";

import Register from "./pages/register.jsx";
import Activate from "./pages/activate.jsx";
import Login from "./pages/login.jsx";
import ForgotPassword from "./pages/forgotPassword.jsx";
import ResetPassword from "./pages/resetPassword.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/register" element={<Register />} /> 
          <Route path="/activate/:uid/:token" element={<Activate />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:uid/:token" element={<ResetPassword />} />
          {/* <Route path="/home" element={<Home />} /> */}
          {/* <Route path="/profile" element={<UserProfile />} /> */}
          {/* <Route path="/chat" element={<Chat />} /> */}
          <Route path="/admin/users" element={<AdminUserDashboard />} />
          <Route path="/admin/reports" element={<AdminReportDashboard />} />
          {/* <Route path="/guest" element={<Guest />} /> */}
          {/* <Route path="/api" element={<PublicAPI />} /> */}
          {/* <Route path="*" element={<Navigate to="/" replace />} /> */}
        </Routes>
      </div>
      <Toast />
    </>
  );
}
