import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm py-3 mb-4">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <span className="fs-3">⭐</span>
          <span className="fw-bold tracking-tight">RatingHub</span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                Home
              </Link>
            </li>
            {user && (
              <li className="nav-item">
                <Link className="nav-link" to="/dashboard">
                  Dashboard
                </Link>
              </li>
            )}
            {user && user.role === 'SystemAdmin' && (
              <li className="nav-item">
                <Link className="nav-link text-warning fw-semibold" to="/admin">
                  Admin Panel
                </Link>
              </li>
            )}
          </ul>
          <div className="d-flex align-items-center gap-3">
            {user ? (
              <>
                <span className="navbar-text text-light-50 me-2 d-none d-sm-inline">
                  Hello, <strong className="text-white">{user.username}</strong>
                  <span className={`badge badge-role ms-2 ${
                    user.role === 'SystemAdmin'
                      ? 'badge-role-admin'
                      : user.role === 'StoreOwner'
                      ? 'badge-role-owner'
                      : 'badge-role-user'
                  }`}>
                    {user.role}
                  </span>
                </span>
                <button
                  onClick={handleLogout}
                  className="btn btn-outline-light btn-sm px-3"
                  style={{ borderRadius: '8px' }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  className="btn btn-link text-decoration-none text-light me-2"
                  to="/login"
                >
                  Sign In
                </Link>
                <Link
                  className="btn btn-premium btn-sm"
                  to="/register"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
