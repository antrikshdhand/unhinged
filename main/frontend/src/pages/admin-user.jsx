import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { adminApi } from "../lib/api";
import "../styles/styles.css";

const AdminUserDashboard = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deactivating, setDeactivating] = useState(false);
  const [reason, setReason] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // For demo purposes, we'll use a hardcoded admin ID
  // In a real app, you'd get this from authentication context
  const CURRENT_ADMIN_ID = 1; // Replace with actual admin user ID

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

  const handleDeactivateUser = async () => {
    if (!selectedUser) return;
    
    if (!reason.trim()) {
      alert('Please provide a reason for deactivation');
      return;
    }
    
    try {
      setDeactivating(true);
      await adminApi.deactivateUser(selectedUser.id, CURRENT_ADMIN_ID, reason.trim());
      
      // Update the user in the local state
      setUsers(users.map(user => 
        user.id === selectedUser.id 
          ? { ...user, status: 'Inactive' }
          : user
      ));
      
      // Update selected user
      setSelectedUser({ ...selectedUser, status: 'Inactive' });
      setReason('');
      
      alert('User account has been deactivated successfully and logged to moderation records');
    } catch (err) {
      console.error('Deactivation error:', err);
      alert('Failed to deactivate user: ' + err.message);
    } finally {
      setDeactivating(false);
    }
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

          <button className="btn btn--outline w-full mt-auto">Logout</button>
        </nav>
      </aside>
      <div className="flex flex-1 flex-col md:flex-row gap-6 px-6">
        {/* Main Content */}
        <main className="flex-1">
          <div className="card">
            {/* Search bar */}
            <div className="flex justify-between items-center mb-4 gap-6">
              <h3 className="text-ink-800 font-semibold">Users</h3>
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
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className={`cursor-pointer ${
                        selectedUser?.id === user.id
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
                          className={`chip ${
                            user.status === "Active"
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

            {/* User Details Panel */}
            {selectedUser && (
              <div className="card mt-4">
                <h4 className="font-semibold mb-2">{selectedUser.name}</h4>
                <p className="text-gray-700">Email: {selectedUser.email}</p>
                <p className="text-gray-700">First Name: {selectedUser.firstName}</p>
                <p className="text-gray-700">Last Name: {selectedUser.lastName}</p>
                <p className="text-gray-700">Joined: {selectedUser.joined}</p>
                <p className="text-gray-700">Last Login: {selectedUser.lastLogin}</p>
                {selectedUser.age && (
                  <p className="text-gray-700">Age: {selectedUser.age}</p>
                )}
                <p className="text-gray-700">Staff: {selectedUser.isStaff ? "Yes" : "No"}</p>
                <p className="text-gray-700">Superuser: {selectedUser.isSuperuser ? "Yes" : "No"}</p>
                <p className="mt-2 text-muted text-sm">
                  Reason for action *
                </p>
                <textarea 
                  className="textarea mt-1"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter reason for deactivation (required)..."
                  disabled={selectedUser.status === 'Inactive'}
                ></textarea>
                <div className="mt-4">
                  <button 
                    className="btn btn--danger"
                    onClick={handleDeactivateUser}
                    disabled={deactivating || selectedUser.status === 'Inactive' || !reason.trim()}
                  >
                    {deactivating ? 'Deactivating...' : 
                    selectedUser.status === 'Inactive' ? 'Account Inactive' : 'Deactivate Account'}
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