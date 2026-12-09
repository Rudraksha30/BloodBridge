import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Lock, Eye, EyeOff, CheckCircle } from "lucide-react";

import { resetPassword } from "../../services/authService";

function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  const resetToken = location.state?.resetToken || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const passwordPattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9])\S{8,100}$/;

    if (!passwordPattern.test(newPassword)) {
      setError(
        "Password must be 8–100 characters and include uppercase, lowercase, a number, and a special character. Spaces are not allowed.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    try {
      setLoading(true);

      await resetPassword(resetToken, newPassword, confirmPassword);

      setSuccess(true);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to reset password. Please request a new OTP.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (!resetToken && !success) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-heading">
            <h1>Reset Session Expired</h1>
            <p>Please verify your OTP again before resetting your password.</p>
          </div>

          <Link className="auth-submit-link" to="/forgot-password">
            Start Again
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-heading">
            <span className="auth-icon">
              <CheckCircle size={28} />
            </span>

            <h1>Password Reset Successful!</h1>

            <p>
              Your BloodBridge account password has been updated successfully.
              You can now log in using your new password.
            </p>
          </div>

          <button
            type="button"
            className="auth-submit-btn"
            onClick={() => navigate("/login", { replace: true })}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-heading">
          <span className="auth-icon">B</span>

          <h1>Reset Password</h1>

          <p>Create a new password for your BloodBridge account.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>New Password</label>

          <div className="auth-input-group">
            <Lock size={18} />

            <input
              type={showPassword ? "text" : "password"}
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.target.value);
                setError("");
              }}
              placeholder="Enter new password"
              required
            />

            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword((previous) => !previous)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <label>Confirm New Password</label>

          <div className="auth-input-group">
            <Lock size={18} />

            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setError("");
              }}
              placeholder="Confirm new password"
              required
            />

            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowConfirmPassword((previous) => !previous)}
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <p className="password-hint">
            Password must contain at least 8 characters, including uppercase,
            lowercase, a number, and a special character. Spaces are not
            allowed.
          </p>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? "Updating Password..." : "Reset Password"}
          </button>
        </form>

        <p className="auth-switch">
          <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}

export default ResetPassword;
