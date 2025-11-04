// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import { bootAuth } from "./lib/authApi.js";
import { useEffect, useState } from "react";

import Navbar from "./components/Navbar.jsx";
import Toast from "./components/Toast.jsx";
import RequireAdmin from "./components/RequireAdmin.jsx";
import RequireUser from "./components/RequireUser";

import Landing from "./pages/landing.jsx";
import Home from "./pages/home.jsx";
import Guest from "./pages/guest.jsx";
import UserProfile from "./pages/user_profile.jsx";
import Chats from "./pages/chats.jsx";
import ChatRoom from "./pages/chat-room.jsx";
import AdminReportDashboard from "./pages/admin-reports.jsx";
import AdminUserDashboard from "./pages/admin-user.jsx";
// import Guest from "./pages/guest.jsx";
// import PublicAPI from "./pages/public-api.jsx";

import Register from "./pages/register.jsx";
import Activate from "./pages/activate.jsx";
import Login from "./pages/login.jsx";
import ForgotPassword from "./pages/forgotPassword.jsx";
import ResetPassword from "./pages/resetPassword.jsx";

import NotFound from "./pages/NotFound";
import ServerError from "./pages/ServerError";

export default function App() {
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    (async () => {
      const ok = await bootAuth(); // refresh if cookie exists
      setLoggedIn(ok);
      setReady(true);
    })();
  }, []);

  if (!ready) return null;   // or a small loader

  return (
    <>
      <Navbar loggedIn={loggedIn} />
      <div className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/landing" replace />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/register" element={<Register />} />
          <Route path="/activate/:uid/:token" element={<Activate />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:uid/:token" element={<ResetPassword />} />

          <Route
            path="/home"
            element={
              <RequireUser>
                <Home />
              </RequireUser>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireUser>
                <UserProfile />
              </RequireUser>
            }
          />
          <Route
            path="/chats"
            element={
              <RequireUser>
                <Chats />
              </RequireUser>
            }
          />
          <Route
            path="/chats/:chatId"
            element={
              <RequireUser>
                <ChatRoom />
              </RequireUser>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RequireAdmin>
                <AdminUserDashboard />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <RequireAdmin>
                <AdminReportDashboard />
              </RequireAdmin>
            }
          />

          <Route path="/guest" element={<Guest />} />

          <Route path="/server-error" element={<ServerError />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Toast />
    </>
  );
}