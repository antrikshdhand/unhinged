import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { adminApi } from "../lib/adminController";
import "../styles/styles.css";

const AdminReportDashboard = () => {
  const [selectedReport, setSelectedReport] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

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

  // Filter reports based on search term
  const filteredReports = reports.filter(report =>
    report.reportedUser.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.reportedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.reason.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination calculations
  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedReports = filteredReports.slice(startIndex, endIndex);

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleDismissReport = async (reportId) => {
    try {
      await adminApi.updateReportStatus(reportId, "Dismissed");
      alert("Report dismissed successfully.");
      await fetchReports(); // refresh the list
      setSelectedReport(null);
    } catch (err) {
      alert("Failed to dismiss report: " + err.message);
    }
  };

  const handleDeactivateAccount = async (report) => {
    try {
      const moderatorId = localStorage.getItem("admin_id");

      // Step 1: deactivate the reported user
      await adminApi.setUserStatus(
        report.reportedUserId,
        moderatorId,
        "Inactive",
        "User deactivated due to report"
      );

      // Step 2: mark the report as resolved / user deactivated
      await adminApi.updateReportStatus(report.id, "User deactivated");

      alert("User has been deactivated and report closed.");
      await fetchReports(); // refresh the list
      setSelectedReport(null);
    } catch (err) {
      alert("Failed to deactivate user: " + err.message);
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    setSelectedReport(null); // Clear selection when changing pages
  };

  const getChipClass = (status) => {
    switch (status) {
      case "Dismissed":
        return "chip--ok";
      case "User deactivated":
        return "chip--offline";
      case "Reported":
      default:
        return "chip--warn";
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
            className={({ isActive }) =>
              `btn ${isActive ? "bg-accent" : "btn--outline"} w-full`
            }
          >
            Users
          </NavLink>

          <NavLink
            to="/admin/reports"
            className={({ isActive }) =>
              `btn ${isActive ? "bg-accent" : "btn--outline"} w-full`
            }
          >
            Reports
          </NavLink>

          <NavLink
            to="/logout"
            className="btn btn--outline"
          >
            Logout
          </NavLink>        
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-6">
        <div className="card">
          {/* Search bar */}
          <div className="flex justify-between items-center mb-4 gap-6">
            <h3 className="text-ink-800 font-semibold">
              Reports ({filteredReports.length} total)
            </h3>
            <input
              type="text"
              placeholder="Search reports..."
              className="input w-60"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
              {paginatedReports.length > 0 ? (
                paginatedReports.map((report) => (
                  <tr
                    key={report.id}
                    className={`cursor-pointer ${selectedReport?.id === report.id ? "bg-cream" : ""
                      }`}
                    onClick={() => setSelectedReport(report)}
                  >
                    <td>{report.id}</td>
                    <td>{report.date}</td>
                    <td>{report.reportedUser}</td>
                    <td>{report.reportedBy}</td>
                    <td>{report.reason}</td>
                    <td>
                      <span className={`chip ${getChipClass(report.status)}`}>
                        {report.status}
                      </span>
                    </td>
                    <td>→</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center text-gray-500 py-4">
                    {searchTerm ? 'No reports found matching your search.' : 'No reports found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredReports.length)} of {filteredReports.length} reports
              </div>
              <div className="flex gap-2">
                {/* Previous button */}
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="btn btn--outline px-3 py-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                {/* Page numbers */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`btn px-3 py-1 text-sm ${
                      currentPage === page ? "bg-accent" : "btn--outline"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                {/* Next button */}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="btn btn--outline px-3 py-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* Report Details Panel */}
          {selectedReport && (
            <div className="card mt-4 p-6 rounded-xl shadow-sm bg-white border border-gray-200">
              <h3 className="font-semibold mb-4 text-gray-900">
                Report @{String(selectedReport.id).slice(0, 7)}
              </h3>

              {/* Top metadata bar */}
              <div className="flex flex-wrap rounded-xl justify-between items-center bg-gray-100 px-6 py-3 mb-4 text-sm text-gray-800 shadow-sm">
                <p>
                  <span className="font-medium">Reported User:</span>{" "}
                  <a
                    href={`/admin/users/${selectedReport.reportedUserId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-blue-600"
                  >
                    {selectedReport.reportedUser}
                  </a>
                </p>
                <p>
                  <span className="font-medium">Reported By:</span>{" "}
                  <a
                    href={`/admin/users/${selectedReport.reporterId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-blue-600"
                  >
                    {selectedReport.reportedBy}
                  </a>
                </p>
                <p>
                  <span className="font-medium">Reason:</span>{" "}
                  {selectedReport.reason}
                </p>
              </div>

              {/* Description */}
              <div className="mb-4 space-y-0.5">
                <h4 className="font-semibold text-gray-900 text-base leading-tight mt-0 mb-1">
                  Additional description provided by reporter
                </h4>
                <p className="italic text-gray-700 text-sm leading-snug">
                  {selectedReport.description ||
                    "No additional description provided."}
                </p>
              </div>

              {/* Conditional Footer */}
              {selectedReport.status === "Reported" ? (
                // Show action buttons
                <div className="flex gap-3 mt-8">
                  <button
                    className="btn rounded-full px-4 py-2 font-medium shadow-sm transition"
                    onClick={() => handleDismissReport(selectedReport.id)}
                  >
                    Dismiss Report
                  </button>
                  <button
                    className="btn rounded-full px-4 py-2 font-semibold shadow-sm transition"
                    onClick={() => handleDeactivateAccount(selectedReport)}
                  >
                    Deactivate Account
                  </button>
                </div>
              ) : (
                // Show summary text instead
                <div className="mt-8 bg-white border border-gray-300 px-6 py-4 text-sm text-gray-800">
                  <p className="leading-snug">
                    {/* <span className="font-semibold">Result:</span>{" "} */}
                    {selectedReport.status === "Dismissed" && (
                      <>Case dismissed at{" "}
                        <span className="italic text-gray-600">
                          {selectedReport.resolvedAt
                            ? new Date(selectedReport.resolvedAt).toLocaleString()
                            : "unknown time"}
                        </span>.</>
                    )}
                    {selectedReport.status === "User deactivated" && (
                      <>User{" "}
                        <span className="font-medium text-gray-900">
                          {selectedReport.reportedUser}
                        </span>{" "}
                        was deactivated at{" "}
                        <span className="italic text-gray-600">
                          {selectedReport.resolvedAt
                            ? new Date(selectedReport.resolvedAt).toLocaleString()
                            : "unknown time"}
                        </span>.</>
                    )}
                  </p>
                </div>

              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminReportDashboard;