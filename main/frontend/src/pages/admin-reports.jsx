import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import "../styles/styles.css";

const AdminReportDashboard = () => {
  const [selectedReport, setSelectedReport] = useState(null);

  // Placeholder user data (replace with dynamic data later)
  const reports = [
    {
      id: 1,
      date: "2025-01-15 09:23",
      reporteduser: "Izzy Stevens",
      reportedby: "Marvin Jones",
      reason: "Inappropriate behavior",
      description: "she has nude pictures.",
      status: "Active",
    },
    {
      id: 2,
      date: "2025-01-20 01:22",
      reporteduser: "Jane Doe",
      reportedby: "Jeff Harrison",
      reason: "Spam",
      description: "This user is spamming the chat.",
      status: "Active",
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
            <h3 className="text-ink-800 font-semibold">Reports</h3>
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
                <th>Report ID</th>
                <th>Report Date</th>
                <th>Reported User</th>
                <th>Reported By</th>
                <th>Reason</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r, idx) => (
                <tr
                  key={idx}
                  className={`cursor-pointer ${
                    selectedReport?.id === r.id
                      ? "bg-cream"
                      : ""
                  }`}
                  onClick={() => setSelectedReport(r)}
                >
                  <td>{r.id}</td>
                  <td>{r.date}</td>
                  <td>{r.reporteduser}</td>
                  <td>{r.reportedby}</td>
                  <td>{r.reason}</td>
                  <td>{r.status}</td>
                  <td>
                    <span
                      className={`chip ${
                        r.status === "Active"
                          ? "chip--ok"
                          : "chip--offline"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td>→</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* User Details Panel */}
          {selectedReport && (
            <div className="card mt-4">
              <h4 className="font-semibold mb-2">{selectedReport.id}</h4>
              <p className="text-gray-700">User Name: {selectedReport.reporteduser}</p>
              <p className="text-gray-700">Age: {selectedReport.description}</p>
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

export default AdminReportDashboard;