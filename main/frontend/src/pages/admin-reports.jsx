import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { adminApi } from "../lib/adminController";
import "../styles/styles.css";

const AdminReportDashboard = () => {
  const [selectedReport, setSelectedReport] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await adminApi.getReports();
      setReports(response.reports);
    } catch (err) {
      console.error("Full error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Loading reports...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen text-red-600">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="flex">
          {/* Sidebar */}
          <aside className="card w-40 bg-white rounded-2xl shadow-md p-6 flex flex-col gap-4 h-fit">
            <h2 className="text-ink-800 font-semibold mb-4">UnHinged Admin</h2>
            <nav className="flex flex-col gap-3">
              <NavLink
                to="/admin/users"
                className={({ isActive }) => `btn ${isActive ? "bg-accent" : "btn--outline"} w-full`}
              >
                Users
              </NavLink>
    
              <NavLink
                to="/admin/reports"
                className={({ isActive }) => `btn ${isActive ? "bg-accent" : "btn--outline"} w-full`}
              >
                Reports
              </NavLink>
    
              <button className="btn btn--outline w-full mt-auto">Logout</button>
            </nav>
          </aside>

      {/* Main Content */}
      <main className="flex-1 px-6">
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
              {reports.map((report) => (
                <tr
                  key={report.id}
                  className={`cursor-pointer ${
                    selectedReport?.id === report.id
                      ? "bg-cream"
                      : ""
                  }`}
                  onClick={() => setSelectedReport(report)}
                >
                  <td>{report.id}</td>
                  <td>{report.date}</td>
                  <td>{report.reportedUser}</td>
                  <td>{report.reportedBy}</td>
                  <td>{report.reason}</td>
                  <td>
                    <span
                      className={`chip ${
                        report.status === "Active"
                          ? "chip--ok"
                          : "chip--offline"
                      }`}
                    >
                      {report.status}
                    </span>
                  </td>
                  <td>→</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Report Details Panel */}
          {selectedReport && (
            <div className="card mt-4">
              <h4 className="font-semibold mb-2">Report #{selectedReport.id}</h4>
              <p className="text-gray-700">Reported User: {selectedReport.reportedUser}</p>
              <p className="text-gray-700">Reported By: {selectedReport.reportedBy}</p>
              <p className="text-gray-700">Reason: {selectedReport.reason}</p>
              <p className="text-gray-700">Description: {selectedReport.description}</p>
              <p className="text-gray-700">Date: {selectedReport.date}</p>
              <p className="text-gray-700">Status: {selectedReport.status}</p>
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