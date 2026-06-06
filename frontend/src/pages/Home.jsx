import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/common/Navbar';

const Home = () => {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Reviews modal state
  const [selectedStore, setSelectedStore] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  
  // Submit review form state
  const [stars, setStars] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  const fetchStores = async () => {
    try {
      setLoading(true);
      const response = await api.get('/stores');
      setStores(response.data.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch stores. Please try again.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleOpenReviews = async (store) => {
    setSelectedStore(store);
    setReviewsLoading(true);
    setSubmitError('');
    setSubmitSuccess('');
    setReviewText('');
    setStars(5);
    try {
      const response = await api.get(`/ratings/store/${store.id}`);
      setReviews(response.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleCloseReviews = () => {
    setSelectedStore(null);
    setReviews([]);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!user) {
      setSubmitError('You must be logged in to submit a review.');
      return;
    }

    if (user.role !== 'User') {
      setSubmitError('Only registered Customers (role: User) can rate stores.');
      return;
    }

    try {
      await api.post('/ratings', {
        storeId: selectedStore.id,
        stars,
        review: reviewText
      });

      setSubmitSuccess('Review submitted successfully!');
      setReviewText('');
      setStars(5);
      
      // Reload reviews for this store
      const response = await api.get(`/ratings/store/${selectedStore.id}`);
      setReviews(response.data.data);

      // Refresh stores list to update average ratings on home screen
      fetchStores();
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to submit review.';
      setSubmitError(errMsg);
    }
  };

  // Filter stores based on search query
  const filteredStores = stores.filter((store) => {
    const term = search.toLowerCase();
    return (
      store.name.toLowerCase().includes(term) ||
      store.address.toLowerCase().includes(term)
    );
  });

  return (
    <div className="pb-5">
      <Navbar />

      <div className="container">
        {/* Banner Section */}
        <div className="p-5 mb-5 rounded-4 bg-gradient-primary text-white shadow">
          <div className="row align-items-center">
            <div className="col-lg-8">
              <h1 className="display-4 fw-bold mb-3">Find & Rate Local Stores</h1>
              <p className="lead mb-0 opacity-75">
                Discover the best businesses in town rated by customers like you. Share your reviews and help others make smarter decisions.
              </p>
            </div>
            <div className="col-lg-4 text-end d-none d-lg-block">
              <span className="display-1">🏢⭐</span>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="row mb-4">
          <div className="col-md-6 mx-auto">
            <div className="input-group shadow-sm">
              <span className="input-group-text bg-white border-end-0">🔍</span>
              <input
                type="text"
                className="form-control form-control-premium border-start-0"
                placeholder="Search stores by name or address..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Error Handler */}
        {error && (
          <div className="alert alert-danger shadow-sm text-center" role="alert">
            {error}
          </div>
        )}

        {/* Store Grid */}
        {loading ? (
          <div className="text-center my-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading stores...</span>
            </div>
          </div>
        ) : filteredStores.length === 0 ? (
          <div className="text-center my-5 py-5 card-premium p-5">
            <span className="fs-1">🤷‍♂️</span>
            <h3 className="mt-3 fw-bold">No stores found</h3>
            <p className="text-muted">Try refining your search keyword.</p>
          </div>
        ) : (
          <div className="row g-4">
            {filteredStores.map((store) => {
              const avg = parseFloat(store.averageRating || 0).toFixed(1);
              const total = store.totalReviews || 0;
              
              return (
                <div className="col-md-6 col-lg-4" key={store.id}>
                  <div className="card h-100 card-premium d-flex flex-column justify-content-between p-4">
                    <div>
                      <h4 className="fw-bold mb-2 text-dark">{store.name}</h4>
                      <p className="text-muted small mb-3">📍 {store.address}</p>
                      <p className="text-secondary small mb-4 line-clamp-3">
                        {store.description || 'No description available for this store.'}
                      </p>
                    </div>

                    <div className="border-top pt-3 mt-3">
                      <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center gap-1">
                          <span className="text-warning fs-5">★</span>
                          <strong className="fs-5">{avg}</strong>
                          <span className="text-muted small">({total} reviews)</span>
                        </div>
                        <button
                          onClick={() => handleOpenReviews(store)}
                          className="btn btn-outline-primary btn-sm px-3"
                          style={{ borderRadius: '8px' }}
                        >
                          View Reviews
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Reviews Modal */}
        {selectedStore && (
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)' }}
          >
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content border-0 rounded-4 shadow-lg">
                <div className="modal-header border-bottom-0 pb-0">
                  <div>
                    <h3 className="modal-title fw-bold text-dark">{selectedStore.name}</h3>
                    <p className="text-muted mb-0 small">📍 {selectedStore.address}</p>
                  </div>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={handleCloseReviews}
                    aria-label="Close"
                  ></button>
                </div>

                <div className="modal-body p-4">
                  <div className="row g-4">
                    {/* Reviews List */}
                    <div className="col-md-6 border-end">
                      <h5 className="fw-bold mb-3">Customer Reviews</h5>
                      
                      {reviewsLoading ? (
                        <div className="text-center py-4">
                          <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                        </div>
                      ) : reviews.length === 0 ? (
                        <div className="text-center py-5 text-muted">
                          <p className="fs-3 mb-1">✍️</p>
                          <p className="small mb-0">No reviews yet. Be the first to rate!</p>
                        </div>
                      ) : (
                        <div style={{ maxHeight: '350px', overflowY: 'auto', paddingRight: '8px' }}>
                          {reviews.map((rev) => (
                            <div className="border-bottom pb-3 mb-3" key={rev.id}>
                              <div className="d-flex align-items-center justify-content-between mb-1">
                                <strong className="text-dark small">{rev.user?.username || 'Anonymous'}</strong>
                                <span className="text-warning small">
                                  {Array.from({ length: rev.stars }).map((_, i) => '★')}
                                </span>
                              </div>
                              <p className="text-secondary small mb-1">{rev.review || 'No review comments left.'}</p>
                              <span className="text-muted" style={{ fontSize: '0.7rem' }}>
                                {new Date(rev.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Write Review Form */}
                    <div className="col-md-6">
                      <h5 className="fw-bold mb-3">Write a Review</h5>
                      {user ? (
                        user.role === 'User' ? (
                          <form onSubmit={handleReviewSubmit}>
                            {submitError && (
                              <div className="alert alert-danger py-2 small" role="alert">
                                {submitError}
                              </div>
                            )}
                            {submitSuccess && (
                              <div className="alert alert-success py-2 small" role="alert">
                                {submitSuccess}
                              </div>
                            )}

                            <div className="mb-3">
                              <label className="form-label small fw-bold">Star Rating</label>
                              <div className="star-rating-input">
                                <input
                                  type="radio"
                                  id="star5"
                                  name="rating"
                                  value="5"
                                  checked={stars === 5}
                                  onChange={() => setStars(5)}
                                />
                                <label htmlFor="star5">★</label>
                                <input
                                  type="radio"
                                  id="star4"
                                  name="rating"
                                  value="4"
                                  checked={stars === 4}
                                  onChange={() => setStars(4)}
                                />
                                <label htmlFor="star4">★</label>
                                <input
                                  type="radio"
                                  id="star3"
                                  name="rating"
                                  value="3"
                                  checked={stars === 3}
                                  onChange={() => setStars(3)}
                                />
                                <label htmlFor="star3">★</label>
                                <input
                                  type="radio"
                                  id="star2"
                                  name="rating"
                                  value="2"
                                  checked={stars === 2}
                                  onChange={() => setStars(2)}
                                />
                                <label htmlFor="star2">★</label>
                                <input
                                  type="radio"
                                  id="star1"
                                  name="rating"
                                  value="1"
                                  checked={stars === 1}
                                  onChange={() => setStars(1)}
                                />
                                <label htmlFor="star1">★</label>
                              </div>
                            </div>

                            <div className="mb-3">
                              <label className="form-label small fw-bold" htmlFor="reviewText">
                                Review Text (optional)
                              </label>
                              <textarea
                                className="form-control form-control-premium"
                                id="reviewText"
                                rows="4"
                                placeholder="Share details of your experience..."
                                value={reviewText}
                                onChange={(e) => setReviewText(e.target.value)}
                              ></textarea>
                            </div>

                            <button type="submit" className="btn btn-premium w-100 py-2 mt-2">
                              Submit Review
                            </button>
                          </form>
                        ) : (
                          <div className="alert alert-info py-3 text-center small mb-0" role="alert">
                            ⚠️ Account restricted. Only Customers (role: User) can submit reviews.
                          </div>
                        )
                      ) : (
                        <div className="text-center py-4 border rounded-3 bg-light">
                          <p className="small text-muted mb-3">You need to be logged in to rate stores.</p>
                          <a href="/login" className="btn btn-primary btn-sm px-4 rounded-3">
                            Login Now
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
