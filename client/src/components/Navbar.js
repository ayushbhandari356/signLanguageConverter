import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 8h1a4 4 0 0 1 0 8h-1"/>
          <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
          <line x1="6" y1="1" x2="6" y2="4"/>
          <line x1="10" y1="1" x2="10" y2="4"/>
          <line x1="14" y1="1" x2="14" y2="4"/>
        </svg>
        Sign<span>Bridge</span>
      </Link>

      <div className="nav-links">
        <NavLink to="/" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} end>
          Home
        </NavLink>
        <NavLink to="/about" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          About
        </NavLink>

        {user ? (
          <>
            <NavLink to="/converter" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Converter
            </NavLink>
            <NavLink to="/history" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              History
            </NavLink>
            <span style={{ color: 'var(--text-muted)', fontSize: 13, margin: '0 4px' }}>
              Hi, {user.username}
            </span>
            <button className="btn btn-ghost" onClick={handleLogout} style={{ fontSize: 13 }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Login
            </NavLink>
            <Link to="/register" className="btn btn-primary" style={{ padding: '8px 18px', fontSize: 13 }}>
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
