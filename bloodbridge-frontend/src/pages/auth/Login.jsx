import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock } from "lucide-react";

import { loginUser } from "../../services/authService";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await loginUser({
        email: formData.email,
        password: formData.password,
      });

      // Make sure the backend returned a JWT token.
      if (!response.token) {
        setError("Login response did not contain an authentication token.");
        return;
      }

      // Save the JWT token for authenticated API requests.
      localStorage.setItem("bloodbridge-token", response.token);

      // Save the logged-in user's basic details.
      const userData = {
        userId: response.userId,
        fullName: response.fullName,
        email: response.email,
        role: response.role,
      };

      localStorage.setItem("bloodbridge-user", JSON.stringify(userData));

      // Navigate according to the user's role.
      switch (response.role) {
        case "DONOR":
          navigate("/donor/dashboard");
          break;

        case "HOSPITAL":
          navigate("/hospital/dashboard");
          break;

        case "ADMIN":
          navigate("/admin/dashboard");
          break;

        default:
          localStorage.removeItem("bloodbridge-token");
          localStorage.removeItem("bloodbridge-user");
          setError("Your account has an invalid role. Please contact support.");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Invalid email or password. Please try again.";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-heading">
          <span className="auth-icon">B</span>
          <h1>Welcome Back</h1>
          <p>Login to your BloodBridge account</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>Email Address</label>

          <div className="auth-input-group">
            <Mail size={18} />

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <label>Password</label>

          <div className="auth-input-group">
            <Lock size={18} />

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
