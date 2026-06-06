import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }

    // Check if redirected due to expired token
    const params = new URLSearchParams(location.search);
    if (params.get('expired')) {
      setInfoMessage('Your session has expired. Please sign in again.');
    }
  }, [user, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
      setLoading(false);
      navigate('/dashboard');
    } catch (err) {
      // Error message is already handled and thrown from context
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-5">
            
            {/* Logo and header */}
            <div className="text-center mb-4">
              <Link to="/" className="text-decoration-none text-dark d-inline-flex align-items-center gap-2 fs-2 fw-bold">
                <span>⭐</span> RatingHub
              </Link>
              <p className="text-muted small">Sign in to rate and manage local stores</p>
            </div>

            <div className="card card-premium p-4 p-sm-5">
              <h3 className="fw-bold mb-4 text-center">Welcome Back</h3>

              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {error}
                </div>
              )}

              {infoMessage && (
                <div className="alert alert-info py-2 small" role="alert">
                  {infoMessage}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold" htmlFor="email">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    className="form-control form-control-premium"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label small fw-semibold mb-0" htmlFor="password">
                      Password
                    </label>
                  </div>
                  <input
                    type="password"
                    id="password"
                    className="form-control form-control-premium"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-premium w-100 py-3 mt-2"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  ) : null}
                  Sign In
                </button>
              </form>

              <div className="text-center mt-4 border-top pt-3">
                <span className="small text-muted">Don't have an account? </span>
                <Link to="/register" className="small fw-semibold text-primary text-decoration-none">
                  Sign up
                </Link>
              </div>
            </div>

            <div className="text-center mt-3">
              <Link to="/" className="small text-secondary text-decoration-none">
                ← Back to Home
              </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
