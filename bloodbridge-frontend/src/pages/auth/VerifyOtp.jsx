import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

import { verifyPasswordResetOtp } from "../../services/authService";

function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email) {
      navigate("/forgot-password", { replace: true });
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await verifyPasswordResetOtp(email, otp);

      if (!response.resetToken) {
        setError("OTP verification response did not contain a reset token.");
        return;
      }

      navigate("/reset-password", {
        state: {
          resetToken: response.resetToken,
        },
      });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Invalid or expired OTP. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (!email) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-heading">
            <h1>Verification Required</h1>
            <p>Please request a password reset OTP first.</p>
          </div>

          <Link className="auth-submit-link" to="/forgot-password">
            Request OTP
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-heading">
          <span className="auth-icon">
            <ShieldCheck size={27} />
          </span>

          <h1>Verify OTP</h1>
          <p>Enter the 6-digit OTP sent to your registered email address.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>6-Digit OTP</label>

          <input
            className="otp-input"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(event) => {
              const value = event.target.value.replace(/\D/g, "").slice(0, 6);
              setOtp(value);
              setError("");
            }}
            placeholder="Enter OTP"
            required
          />

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>

        <p className="auth-switch">
          <Link to="/forgot-password">Request a new OTP</Link>
        </p>
      </div>
    </div>
  );
}

export default VerifyOtp;
