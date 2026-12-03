import { Link } from "react-router-dom";
import { Heart, Hospital } from "lucide-react";

function RegisterChoice() {
  return (
    <div className="auth-page">
      <div className="register-choice">
        <div className="auth-heading">
          <span className="auth-icon">B</span>
          <h1>Join BloodBridge</h1>
          <p>Choose how you want to become part of our network.</p>
        </div>

        <div className="role-cards">
          <div className="role-card">
            <Heart size={42} />
            <h2>Register as Donor</h2>
            <p>
              Join our donor network, manage your availability,
              and help people in need of blood.
            </p>
            <Link to="/register/donor" className="role-btn">
              Continue as Donor
            </Link>
          </div>

          <div className="role-card">
            <Hospital size={42} />
            <h2>Register as Hospital</h2>
            <p>
              Register your hospital to manage emergency blood
              requests and connect with donors.
            </p>
            <Link to="/register/hospital" className="role-btn">
              Continue as Hospital
            </Link>
          </div>
        </div>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterChoice;