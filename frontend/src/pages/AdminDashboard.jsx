import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/common/Navbar';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect if not SystemAdmin
  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (user.role !== 'SystemAdmin') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  // Admin Tables Data States
  const [usersList, setUsersList] = useState([]);
  const [storesList, setStoresList] = useState([]);
  const [ratingsList, setRatingsList] = useState([]);

  // Loading and Error States
  const [activeTab, setActiveTab] = useState('users'); // users, stores, reviews
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch users (Admin only)
      const userRes = await api.get('/users');
      setUsersList(userRes.data.data);

      // Fetch stores (Public endpoint gets all)
      const storeRes = await api.get('/stores');
      const stores = storeRes.data.data;
      setStoresList(stores);

      // Fetch all ratings across all stores (accumulate for admin list)
      const allRatings = [];
      for (const store of stores) {
        try {
          const ratingRes = await api.get(`/ratings/store/${store.id}`);
          const reviews = ratingRes.data.data.map(r => ({
            ...r,
            storeName: store.name,
            storeId: store.id
          }));
          allRatings.push(...reviews);
        } catch (e) {
          console.error(`Failed to fetch ratings for store ${store.id}:`, e);
        }
      }
      setRatingsList(allRatings);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch system data.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'SystemAdmin') {
      loadAdminData();
    }
  }, [user]);

  // Delete User Action
  const handleDeleteUser = async (userId) => {
    if (userId === user.id) {
      setError('You cannot delete your own administrative user account.');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this user? All stores and reviews owned by this user will also be deleted.')) return;
    
    setError('');
    setSuccessMsg('');
    try {
      await api.delete(`/users/${userId}`);
      setSuccessMsg('User and associated data deleted successfully.');
      loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user.');
    }
  };

  // Delete Store Action
  const handleDeleteStore = async (storeId) => {
    if (!window.confirm('Are you sure you want to delete this store? All reviews for this store will also be deleted.')) return;
    
    setError('');
    setSuccessMsg('');
    try {
      await api.delete(`/stores/${storeId}`);
      setSuccessMsg('Store deleted successfully.');
      loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete store.');
    }
  };

  // Delete Review Action
  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    
    setError('');
    setSuccessMsg('');
    try {
      await api.delete(`/ratings/${reviewId}`);
      setSuccessMsg('Review deleted successfully.');
      loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete review.');
    }
  };

  if (!user || user.role !== 'SystemAdmin') return null;

  return (
    <div className="pb-5">
      <Navbar />

      <div className="container">
        
        {/* Alerts */}
        {error && <div className="alert alert-danger shadow-sm mb-4">{error}</div>}
        {successMsg && <div className="alert alert-success shadow-sm mb-4">{successMsg}</div>}

        <div className="mb-4">
          <span className="text-muted small uppercase fw-bold">Platform Overview</span>
          <h2 className="fw-bold mb-0">System Control Center</h2>
        </div>

        {/* System Stats Cards */}
        <div className="row g-4 mb-5">
          <div className="col-md-4">
            <div className="card card-premium p-4 text-center">
              <span className="fs-1">👥</span>
              <h5 className="text-muted mt-2 small">Total Registered Users</h5>
              <h2 className="fw-bold mb-0">{usersList.length}</h2>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card card-premium p-4 text-center">
              <span className="fs-1">🏢</span>
              <h5 className="text-muted mt-2 small">Total Stores Registered</h5>
              <h2 className="fw-bold mb-0">{storesList.length}</h2>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card card-premium p-4 text-center">
              <span className="fs-1">✍️</span>
              <h5 className="text-muted mt-2 small">Total Ratings & Reviews</h5>
              <h2 className="fw-bold mb-0">{ratingsList.length}</h2>
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="card card-premium p-3 mb-4">
          <ul className="nav nav-pills nav-fill">
            <li className="nav-item">
              <button
                className={`nav-link py-2 rounded-3 ${activeTab === 'users' ? 'active bg-dark text-white' : 'text-dark bg-transparent'}`}
                onClick={() => setActiveTab('users')}
              >
                Manage Users
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link py-2 rounded-3 ${activeTab === 'stores' ? 'active bg-dark text-white' : 'text-dark bg-transparent'}`}
                onClick={() => setActiveTab('stores')}
              >
                Manage Stores
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link py-2 rounded-3 ${activeTab === 'reviews' ? 'active bg-dark text-white' : 'text-dark bg-transparent'}`}
                onClick={() => setActiveTab('reviews')}
              >
                Manage Reviews
              </button>
            </li>
          </ul>
        </div>

        {/* Tables Content */}
        <div className="card card-premium p-4">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          ) : (
            <div className="table-responsive">
              {/* USERS TABLE */}
              {activeTab === 'users' && (
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th scope="col" className="border-0">Username</th>
                      <th scope="col" className="border-0">Email</th>
                      <th scope="col" className="border-0">Role</th>
                      <th scope="col" className="border-0">Date Created</th>
                      <th scope="col" className="border-0 text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u.id}>
                        <td><strong className="text-dark">{u.username}</strong></td>
                        <td className="text-muted small">{u.email}</td>
                        <td>
                          <span className={`badge badge-role ${
                            u.role === 'SystemAdmin'
                              ? 'badge-role-admin'
                              : u.role === 'StoreOwner'
                              ? 'badge-role-owner'
                              : 'badge-role-user'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="text-muted small">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className="text-end">
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="btn btn-sm btn-outline-danger px-3 rounded-2"
                            disabled={u.id === user.id}
                          >
                            Delete User
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* STORES TABLE */}
              {activeTab === 'stores' && storesList.length === 0 ? (
                <p className="text-center text-muted mb-0 my-4">No stores registered in the system.</p>
              ) : activeTab === 'stores' ? (
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th scope="col" className="border-0">Store Name</th>
                      <th scope="col" className="border-0">Address</th>
                      <th scope="col" className="border-0">Owner ID</th>
                      <th scope="col" className="border-0">Created Date</th>
                      <th scope="col" className="border-0 text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {storesList.map((s) => (
                      <tr key={s.id}>
                        <td><strong className="text-dark">{s.name}</strong></td>
                        <td className="text-muted small">{s.address}</td>
                        <td className="text-muted small">User #{s.ownerId}</td>
                        <td className="text-muted small">{new Date(s.createdAt).toLocaleDateString()}</td>
                        <td className="text-end">
                          <button
                            onClick={() => handleDeleteStore(s.id)}
                            className="btn btn-sm btn-outline-danger px-3 rounded-2"
                          >
                            Remove Store
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}

              {/* REVIEWS TABLE */}
              {activeTab === 'reviews' && ratingsList.length === 0 ? (
                <p className="text-center text-muted mb-0 my-4">No ratings submitted yet.</p>
              ) : activeTab === 'reviews' ? (
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th scope="col" className="border-0">Store</th>
                      <th scope="col" className="border-0">Customer</th>
                      <th scope="col" className="border-0">Stars</th>
                      <th scope="col" className="border-0">Review Comments</th>
                      <th scope="col" className="border-0 text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ratingsList.map((r) => (
                      <tr key={r.id}>
                        <td><strong className="text-dark">{r.storeName}</strong></td>
                        <td className="text-muted small">{r.user?.username || `User #${r.userId}`}</td>
                        <td>
                          <span className="text-warning">
                            {Array.from({ length: r.stars }).map((_, i) => '★')}
                          </span>
                        </td>
                        <td className="text-secondary small line-clamp-2" style={{ maxWidth: '300px' }}>
                          {r.review || <span className="text-muted italic">No comments</span>}
                        </td>
                        <td className="text-end">
                          <button
                            onClick={() => handleDeleteReview(r.id)}
                            className="btn btn-sm btn-outline-danger px-3 rounded-2"
                          >
                            Delete Review
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
