import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/common/Navbar';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // States for Customer (User) Dashboard
  const [myReviews, setMyReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [editReview, setEditReview] = useState(null); // stores the review being edited
  const [editStars, setEditStars] = useState(5);
  const [editReviewText, setEditReviewText] = useState('');

  // States for StoreOwner Dashboard
  const [myStores, setMyStores] = useState([]);
  const [storesLoading, setStoresLoading] = useState(true);
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [editStore, setEditStore] = useState(null); // stores store being edited
  const [storeName, setStoreName] = useState('');
  const [storeAddress, setStoreAddress] = useState('');
  const [storeDesc, setStoreDesc] = useState('');

  // General Error/Success Messages
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // --- CUSTOMER DATA FETCH & ACTIONS ---
  const fetchMyReviews = async () => {
    if (!user || user.role !== 'User') return;
    try {
      setReviewsLoading(true);
      // Fetch reviews with stores. Note: ratings route handles user ratings by fetching store details
      // Let's create an endpoint or filter. Wait! We can fetch all stores and extract the reviews written by the user,
      // or we can query ratings by store, but the best way is to fetch the current user's profile which we can enhance,
      // or implement a small query on the backend.
      // Wait, let's see what endpoints we have:
      // `/api/ratings/store/:storeId` fetches reviews by store.
      // Do we have an endpoint for user's own ratings?
      // Ah, we can fetch all stores, and for each store we look at the ratings that match the userId.
      // Alternatively, let's look at `storeController.getAllStores` which retrieves all stores,
      // or we can hit `/api/users/me` but `getMe` doesn't return ratings.
      // Let's fetch all stores and filter out ratings that belong to this user. This is easy and robust!
      const storeRes = await api.get('/stores');
      const allStores = storeRes.data.data;
      
      const userRatings = [];
      for (const store of allStores) {
        try {
          const ratingRes = await api.get(`/ratings/store/${store.id}`);
          const storeRatings = ratingRes.data.data;
          const userRatingForStore = storeRatings.find(r => r.userId === user.id);
          if (userRatingForStore) {
            userRatings.push({
              ...userRatingForStore,
              storeName: store.name,
              storeAddress: store.address
            });
          }
        } catch (e) {
          console.error(e);
        }
      }
      setMyReviews(userRatings);
    } catch (err) {
      console.error(err);
      setActionError('Failed to load your reviews.');
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleOpenEditReview = (review) => {
    setEditReview(review);
    setEditStars(review.stars);
    setEditReviewText(review.review || '');
    setActionError('');
    setActionSuccess('');
  };

  const handleUpdateReview = async (e) => {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');
    try {
      await api.put(`/ratings/${editReview.id}`, {
        stars: editStars,
        review: editReviewText
      });
      setActionSuccess('Review updated successfully.');
      setEditReview(null);
      fetchMyReviews();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update review.');
    }
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    setActionError('');
    setActionSuccess('');
    try {
      await api.delete(`/ratings/${id}`);
      setActionSuccess('Review deleted successfully.');
      fetchMyReviews();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete review.');
    }
  };

  // --- STORE OWNER DATA FETCH & ACTIONS ---
  const fetchMyStores = async () => {
    if (!user || (user.role !== 'StoreOwner' && user.role !== 'SystemAdmin')) return;
    try {
      setStoresLoading(true);
      const response = await api.get('/stores');
      // Filter stores owned by current user
      const owned = response.data.data.filter(s => s.ownerId === user.id);
      setMyStores(owned);
    } catch (err) {
      console.error(err);
      setActionError('Failed to load your stores.');
    } finally {
      setStoresLoading(false);
    }
  };

  const handleOpenCreateStore = () => {
    setEditStore(null);
    setStoreName('');
    setStoreAddress('');
    setStoreDesc('');
    setShowStoreModal(true);
    setActionError('');
    setActionSuccess('');
  };

  const handleOpenEditStore = (store) => {
    setEditStore(store);
    setStoreName(store.name);
    setStoreAddress(store.address);
    setStoreDesc(store.description || '');
    setShowStoreModal(true);
    setActionError('');
    setActionSuccess('');
  };

  const handleStoreSubmit = async (e) => {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');

    if (!storeName || !storeAddress) {
      setActionError('Please fill in Name and Address.');
      return;
    }

    try {
      if (editStore) {
        // Edit mode
        await api.put(`/stores/${editStore.id}`, {
          name: storeName,
          address: storeAddress,
          description: storeDesc
        });
        setActionSuccess('Store updated successfully.');
      } else {
        // Create mode
        await api.post('/stores', {
          name: storeName,
          address: storeAddress,
          description: storeDesc
        });
        setActionSuccess('Store created successfully.');
      }
      setShowStoreModal(false);
      fetchMyStores();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to save store details.');
    }
  };

  const handleDeleteStore = async (id) => {
    if (!window.confirm('Are you sure you want to delete this store? This will permanently delete all reviews for it.')) return;
    setActionError('');
    setActionSuccess('');
    try {
      await api.delete(`/stores/${id}`);
      setActionSuccess('Store deleted successfully.');
      fetchMyStores();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete store.');
    }
  };

  // Initial trigger
  useEffect(() => {
    if (user) {
      if (user.role === 'User') {
        fetchMyReviews();
      } else if (user.role === 'StoreOwner') {
        fetchMyStores();
      }
    }
  }, [user]);

  if (!user) return null;

  return (
    <div className="pb-5">
      <Navbar />

      <div className="container">
        {/* Alerts */}
        {actionError && <div className="alert alert-danger shadow-sm mb-4">{actionError}</div>}
        {actionSuccess && <div className="alert alert-success shadow-sm mb-4">{actionSuccess}</div>}

        {/* User Card */}
        <div className="card card-premium p-4 mb-5">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
            <div>
              <span className="text-muted small uppercase fw-bold">My Account Profile</span>
              <h2 className="fw-bold mb-1">{user.username}</h2>
              <p className="text-secondary small mb-0">✉️ {user.email}</p>
            </div>
            <div>
              <span className={`badge badge-role fs-6 px-3 py-2 ${
                user.role === 'SystemAdmin'
                  ? 'badge-role-admin'
                  : user.role === 'StoreOwner'
                  ? 'badge-role-owner'
                  : 'badge-role-user'
              }`}>
                Role: {user.role}
              </span>
            </div>
          </div>
        </div>

        {/* --- CUSTOMER WORKSPACE --- */}
        {user.role === 'User' && (
          <div>
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h3 className="fw-bold mb-0">My Store Reviews</h3>
              <button onClick={() => navigate('/')} className="btn btn-premium btn-sm">
                Browse Stores to Rate
              </button>
            </div>

            {reviewsLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
              </div>
            ) : myReviews.length === 0 ? (
              <div className="text-center py-5 card-premium p-5 text-muted">
                <span className="fs-1">📝</span>
                <h4 className="fw-bold mt-3">You haven't reviewed any stores yet</h4>
                <p className="small mb-4">Your submitted ratings and comments will show up here.</p>
                <button onClick={() => navigate('/')} className="btn btn-primary rounded-3">
                  Find Stores
                </button>
              </div>
            ) : (
              <div className="row g-4">
                {myReviews.map((rev) => (
                  <div className="col-md-6" key={rev.id}>
                    <div className="card card-premium h-100 p-4 d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex align-items-center justify-content-between mb-2">
                          <h5 className="fw-bold text-dark mb-0">{rev.storeName}</h5>
                          <span className="text-warning fs-5">
                            {Array.from({ length: rev.stars }).map((_, i) => '★')}
                            {Array.from({ length: 5 - rev.stars }).map((_, i) => '☆')}
                          </span>
                        </div>
                        <p className="text-muted small mb-2">📍 {rev.storeAddress}</p>
                        <p className="text-secondary small bg-light p-3 rounded-3 mb-3">
                          {rev.review || <span className="text-muted italic">No comments left.</span>}
                        </p>
                      </div>
                      <div className="d-flex align-items-center justify-content-between border-top pt-3 mt-2">
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                          Reviewed on: {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                        <div className="d-flex gap-2">
                          <button
                            onClick={() => handleOpenEditReview(rev)}
                            className="btn btn-sm btn-outline-secondary px-3"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteReview(rev.id)}
                            className="btn btn-sm btn-outline-danger px-3"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- STORE OWNER WORKSPACE --- */}
        {user.role === 'StoreOwner' && (
          <div>
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h3 className="fw-bold mb-0">My Registered Stores</h3>
              <button onClick={handleOpenCreateStore} className="btn btn-premium btn-sm">
                + Register New Store
              </button>
            </div>

            {storesLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
              </div>
            ) : myStores.length === 0 ? (
              <div className="text-center py-5 card-premium p-5 text-muted">
                <span className="fs-1">🏢</span>
                <h4 className="fw-bold mt-3">No stores registered yet</h4>
                <p className="small mb-4">Add your business to RatingHub to receive feedback from customers.</p>
                <button onClick={handleOpenCreateStore} className="btn btn-primary rounded-3">
                  Register Store Now
                </button>
              </div>
            ) : (
              <div className="row g-4">
                {myStores.map((store) => (
                  <div className="col-md-6 col-lg-4" key={store.id}>
                    <div className="card card-premium h-100 p-4 d-flex flex-column justify-content-between">
                      <div>
                        <h4 className="fw-bold text-dark mb-2">{store.name}</h4>
                        <p className="text-muted small mb-2">📍 {store.address}</p>
                        <p className="text-secondary small line-clamp-3 mb-4">
                          {store.description || 'No description provided.'}
                        </p>
                      </div>

                      <div className="border-top pt-3">
                        <div className="d-flex gap-2 justify-content-end">
                          <button
                            onClick={() => handleOpenEditStore(store)}
                            className="btn btn-sm btn-outline-secondary px-3"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteStore(store.id)}
                            className="btn btn-sm btn-outline-danger px-3"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- MODAL FOR REVIEW EDIT --- */}
        {editReview && (
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)' }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 rounded-4 shadow-lg">
                <div className="modal-header border-bottom-0">
                  <h4 className="modal-title fw-bold">Edit Review</h4>
                  <button type="button" className="btn-close" onClick={() => setEditReview(null)}></button>
                </div>
                <form onSubmit={handleUpdateReview}>
                  <div className="modal-body p-4">
                    <div className="mb-3">
                      <label className="form-label small fw-bold">Rating</label>
                      <div className="star-rating-input">
                        {[5, 4, 3, 2, 1].map((val) => (
                          <React.Fragment key={val}>
                            <input
                              type="radio"
                              id={`editStar${val}`}
                              name="editRating"
                              value={val}
                              checked={editStars === val}
                              onChange={() => setEditStars(val)}
                            />
                            <label htmlFor={`editStar${val}`}>★</label>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-bold" htmlFor="editReviewText">
                        Review Text
                      </label>
                      <textarea
                        className="form-control form-control-premium"
                        id="editReviewText"
                        rows="4"
                        placeholder="Update your review details..."
                        value={editReviewText}
                        onChange={(e) => setEditReviewText(e.target.value)}
                      ></textarea>
                    </div>
                  </div>
                  <div className="modal-footer border-top-0 pt-0">
                    <button type="button" className="btn btn-light" onClick={() => setEditReview(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-premium">
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* --- MODAL FOR STORE REGISTER/EDIT --- */}
        {showStoreModal && (
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)' }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 rounded-4 shadow-lg">
                <div className="modal-header border-bottom-0">
                  <h4 className="modal-title fw-bold">
                    {editStore ? 'Edit Store Details' : 'Register New Store'}
                  </h4>
                  <button type="button" className="btn-close" onClick={() => setShowStoreModal(false)}></button>
                </div>
                <form onSubmit={handleStoreSubmit}>
                  <div className="modal-body p-4">
                    <div className="mb-3">
                      <label className="form-label small fw-bold" htmlFor="storeName">
                        Store Name
                      </label>
                      <input
                        type="text"
                        id="storeName"
                        className="form-control form-control-premium"
                        placeholder="e.g. Gourmet Cafe"
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-bold" htmlFor="storeAddress">
                        Store Address
                      </label>
                      <input
                        type="text"
                        id="storeAddress"
                        className="form-control form-control-premium"
                        placeholder="e.g. 123 Main St, New York"
                        value={storeAddress}
                        onChange={(e) => setStoreAddress(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-bold" htmlFor="storeDesc">
                        Description
                      </label>
                      <textarea
                        className="form-control form-control-premium"
                        id="storeDesc"
                        rows="4"
                        placeholder="Provide details about products, services, and operations..."
                        value={storeDesc}
                        onChange={(e) => setStoreDesc(e.target.value)}
                      ></textarea>
                    </div>
                  </div>
                  <div className="modal-footer border-top-0 pt-0">
                    <button type="button" className="btn btn-light" onClick={() => setShowStoreModal(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-premium">
                      {editStore ? 'Save Changes' : 'Register Store'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
