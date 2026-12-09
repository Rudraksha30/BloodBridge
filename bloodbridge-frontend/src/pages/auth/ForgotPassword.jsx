import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";

import { requestPasswordResetOtp } from "../../services/authService";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    try {
      setLoading(true);

      const response = await requestPasswordResetOtp(email.trim());

      setMessage(
        response.message ||
          "If an account exists with this email, an OTP has been sent.",
      );

      navigate("/verify-otp", {
        state: { email: email.trim() },
      });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to send OTP. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-heading">
          <span className="auth-icon">B</span>
          <h1>Forgot Password?</h1>
          <p>
            Enter your registered email address to receive a password reset OTP.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>Email Address</label>

          <div className="auth-input-group">
            <Mail size={18} />

            <input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              placeholder="Enter your registered email"
              required
            />
          </div>

          {error && <p className="form-error">{error}</p>}
          {message && <p className="success-message">{message}</p>}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>
        </form>

        <p className="auth-switch">
          Remember your password? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;
