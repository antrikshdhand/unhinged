import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { adminApi } from "../lib/adminApi";
import { bootAuth } from "../lib/authApi";
import "../styles/styles.css";

const AdminUserDashboard = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deactivating, setDeactivating] = useState(false);
  const [reason, setReason] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminApi.getUsers();
      setUsers(response.users);
    } catch (err) {
      console.error("Full error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination calculations
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleToggleUserStatus = async () => {
    if (!selectedUser) return;
    if (!reason.trim()) {
      alert('Please provide a reason for this action.');
      return;
    }

    const newStatus = selectedUser.status === "Active" ? "Inactive" : "Active";

    try {
      setDeactivating(true);
      await adminApi.setUserStatus(selectedUser.id, newStatus, reason.trim());

      setUsers(users.map(user =>
        user.id === selectedUser.id ? { ...user, status: newStatus } : user
      ));
      setSelectedUser({ ...selectedUser, status: newStatus });
      setReason('');
      alert(`User has been set to ${newStatus}.`);
    } catch (err) {
      alert('Failed to update user: ' + err.message);
    } finally {
      setDeactivating(false);
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    setSelectedUser(null); // Clear selection when changing pages
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Loading users...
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

          <NavLink 
            to="/logout" 
            className="btn btn--outline"
          >
            Logout
          </NavLink>
        </nav>
      </aside>
      <div className="flex flex-1 flex-col md:flex-row gap-6 px-6">
        {/* Main Content */}
        <main className="flex-1">
          <div className="card">
            {/* Search bar */}
            <div className="flex justify-between items-center mb-4 gap-6">
              <h3 className="text-ink-800 font-semibold">
                Users ({filteredUsers.length} total)
              </h3>
              <input
                type="text"
                placeholder="Search by name or email..."
                className="input w-60"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Table */}
            <table className="table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Joined</th>
                  <th>Last Login</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.length > 0 ? (
                  paginatedUsers.map((user) => (
                    <tr
                      key={user.id}
                      className={`cursor-pointer ${selectedUser?.id === user.id
                          ? "bg-cream"
                          : ""
                        }`}
                      onClick={() => setSelectedUser(user)}
                    >
                      <td>{user.id}</td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.joined}</td>
                      <td>{user.lastLogin}</td>
                      <td>
                        <span
                          className={`chip ${user.status === "Active"
                              ? "chip--ok"
                              : "chip--offline"
                            }`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td>→</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center text-gray-500 py-4">
                      {searchTerm ? 'No users found matching your search.' : 'No users found.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  Showing {startIndex + 1}-{Math.min(endIndex, filteredUsers.length)} of {filteredUsers.length} users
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

            {/* User Details Panel */}
            {selectedUser && (
              <div className="card mt-4 p-6 rounded-xl shadow-sm bg-white border border-gray-200">
                {/* Title */}
                <h3 className="font-semibold mb-4 text-gray-900">
                  User @{String(selectedUser.id).slice(0, 7)}
                </h3>

                {/* Top metadata bar */}
                <div className="flex flex-wrap justify-between items-center bg-gray-100 rounded-xl px-6 py-3 mb-4 text-sm text-gray-800 shadow-sm">
                  <p>
                    <span className="font-medium">Name:</span>{" "}
                    {selectedUser.name || `${selectedUser.firstName} ${selectedUser.lastName}`}
                  </p>
                  <p>
                    <span className="font-medium">Email:</span>{" "}
                    <a
                      href={`mailto:${selectedUser.email}`}
                      className="underline hover:text-blue-600"
                    >
                      {selectedUser.email}
                    </a>
                  </p>
                  <p>
                    <span className="font-medium">Status:</span>{" "}
                    <span
                      className={`chip ${selectedUser.status === "Active" ? "chip--ok" : "chip--offline"
                        }`}
                    >
                      {selectedUser.status}
                    </span>
                  </p>
                </div>

                {/* General info section */}
                <div className="mb-4 rounded-lg bg-white p-6 shadow-sm">
                  <h3 className="mb-3 text-lg font-semibold text-gray-800">Profile Overview</h3>
                  <div className="space-y-3 text-sm text-gray-700">
                    <p>
                      <span className="inline-block w-24 font-medium">Joined:</span> {selectedUser.joined}
                    </p>
                    <p>
                      <span className="inline-block w-24 font-medium">Last Login:</span> {selectedUser.lastLogin}
                    </p>
                    <p>
                      <span className="inline-block w-24 font-medium">Age:</span> {selectedUser.age}
                    </p>
                    <p>
                      <span className="inline-block w-24 font-medium">Staff:</span> {selectedUser.isStaff ? "Yes" : "No"}
                    </p>
                    <p>
                      <span className="inline-block w-24 font-medium">Superuser:</span> {selectedUser.isSuperuser ? "Yes" : "No"}
                    </p>
                  </div>
                </div>

                {/* Reason text area */}
                <div className="mt-4">
                  <h4 className="font-semibold text-gray-900 text-base leading-tight mb-1">
                    Reason for action
                  </h4>
                  <textarea
                    className="textarea mt-1 text-sm"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Enter reason for this action..."
                  ></textarea>
                </div>

                {/* Action button */}
                <div className="mt-6 flex gap-3">
                  <button
                    className={`btn rounded-full px-4 py-2 font-semibold shadow-sm transition ${selectedUser.status === "Active" ? "btn--danger" : "btn--ok"
                      }`}
                    onClick={handleToggleUserStatus}
                  >
                    {deactivating
                      ? selectedUser.status === "Active"
                        ? "Deactivating..."
                        : "Reactivating..."
                      : selectedUser.status === "Active"
                        ? "Deactivate Account"
                        : "Reactivate Account"}
                  </button>
                </div>
              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminUserDashboard;