import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register, user } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('User'); // Default to Customer (User)
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username || !email || !password || !role) {
      setError('Please fill in all fields.');
      return;
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters long.');
      return;
    }

    try {
      setLoading(true);
      await register(username, email, password, role);
      setLoading(false);
      navigate('/dashboard');
    } catch (err) {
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
              <p className="text-muted small">Register to rate or showcase local stores</p>
            </div>

            <div className="card card-premium p-4 p-sm-5">
              <h3 className="fw-bold mb-4 text-center">Create Account</h3>

              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold" htmlFor="username">
                    Username
                  </label>
                  <input
                    type="text"
                    id="username"
                    className="form-control form-control-premium"
                    placeholder="john_doe"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>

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

                <div className="mb-3">
                  <label className="form-label small fw-semibold" htmlFor="password">
                    Password
                  </label>
                  <input
                    type="password"
                    id="password"
                    className="form-control form-control-premium"
                    placeholder="Create password (min 6 chars)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold">
                    I want to register as a:
                  </label>
                  <div className="row g-2">
                    <div className="col-6">
                      <input
                        type="radio"
                        className="btn-check"
                        name="role"
                        id="roleUser"
                        autoComplete="off"
                        checked={role === 'User'}
                        onChange={() => setRole('User')}
                      />
                      <label className="btn btn-outline-secondary w-100 py-2" htmlFor="roleUser" style={{ borderRadius: '10px' }}>
                        Customer
                      </label>
                    </div>
                    <div className="col-6">
                      <input
                        type="radio"
                        className="btn-check"
                        name="role"
                        id="roleOwner"
                        autoComplete="off"
                        checked={role === 'StoreOwner'}
                        onChange={() => setRole('StoreOwner')}
                      />
                      <label className="btn btn-outline-secondary w-100 py-2" htmlFor="roleOwner" style={{ borderRadius: '10px' }}>
                        Store Owner
                      </label>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-premium w-100 py-3 mt-2"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  ) : null}
                  Register Account
                </button>
              </form>

              <div className="text-center mt-4 border-top pt-3">
                <span className="small text-muted">Already have an account? </span>
                <Link to="/login" className="small fw-semibold text-primary text-decoration-none">
                  Sign in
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

export default Register;
