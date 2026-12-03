import { Link } from "react-router-dom";

function PublicNavbar() {
  return (
    <nav className="public-navbar">
      <Link to="/" className="brand">
        <span className="brand-icon">B</span>
        BloodBridge
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>
      </div>

      <div className="nav-actions">
        <Link to="/login" className="login-link">
          Login
        </Link>

        <Link to="/register" className="register-btn">
          Register
        </Link>
      </div>
    </nav>
  );
}

export default PublicNavbar;