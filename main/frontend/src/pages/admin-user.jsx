import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import "../styles/styles.css";

const AdminUserDashboard = () => {
  const [selectedUser, setSelectedUser] = useState(null);

  // Placeholder user data (replace with dynamic data later)
  const users = [
    {
      username: "Jane Doe",
      joined: "2025-01-15 09:23",
      lastLogin: "2025-07-20 10:55",
      age: 26,
      status: "Active",
    },
    {
      username: "Izzy Stevens",
      joined: "2025-01-10 01:22",
      lastLogin: "2025-01-28 19:04",
      age: 28,
      status: "Inactive",
    },
  ];

  return (
    <div className="flex">
      {/* Sidebar */}
      <aside className="card w-56 bg-white rounded-2xl shadow-md p-6 flex flex-col gap-4">
        <h2 className="text-ink-800 font-semibold">UnHinged Admin</h2>
        <nav className="flex flex-col gap-3">
          <NavLink
            to="/admin/users"
            className={({ isActive }) => `btn ${isActive ? "bg-accent" : "btn--outline"}`}
          >
            Users
          </NavLink>

          <NavLink
            to="/admin/reports"
            className={({ isActive }) => `btn ${isActive ? "bg-accent" : "btn--outline"}`}
          >
            Reports
          </NavLink>

          <button className="btn btn--outline mt-auto">Logout</button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <div className="card">
          {/* Search bar */}
          <div className="flex justify-between items-center mb-4 gap-6">
            <h3 className="text-ink-800 font-semibold">Users</h3>
            <input
              type="text"
              placeholder="Search"
              className="input w-60"
            />
          </div>

          {/* Table */}
          <table className="table">
            <thead>
              <tr>
                <th>User Name</th>
                <th>Date Joined</th>
                <th>Last Login</th>
                <th>Age</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, idx) => (
                <tr
                  key={idx}
                  className={`cursor-pointer ${
                    selectedUser?.username === u.username
                      ? "bg-cream"
                      : ""
                  }`}
                  onClick={() => setSelectedUser(u)}
                >
                  <td>{u.username}</td>
                  <td>{u.joined}</td>
                  <td>{u.lastLogin}</td>
                  <td>{u.age}</td>
                  <td>
                    <span
                      className={`chip ${
                        u.status === "Active"
                          ? "chip--ok"
                          : "chip--offline"
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td>→</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* User Details Panel */}
          {selectedUser && (
            <div className="card mt-4">
              <h4 className="font-semibold mb-2">{selectedUser.username}</h4>
              <p className="text-gray-700">User Name: {selectedUser.username}</p>
              <p className="text-gray-700">Age: {selectedUser.age}</p>
              <p className="text-gray-700">University: UNSW</p>
              <p className="text-gray-700">Ethnicity: American</p>
              <p className="text-gray-700">Sexuality: Straight</p>
              <p className="mt-2 text-muted text-sm">
                Reason for action
              </p>
              <textarea className="textarea mt-1"></textarea>
              <div className="mt-4">
                <button className="btn btn--danger">Deactivate Account</button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminUserDashboard;