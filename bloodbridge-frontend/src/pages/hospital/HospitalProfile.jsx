import { useEffect, useState } from "react";

import { getHospitalProfile } from "../../services/hospitalService";

import "../../styles/HospitalProfile.css";

function HospitalProfile() {
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHospitalProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getHospitalProfile();
        setHospital(result);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load hospital profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadHospitalProfile();
  }, []);

  if (loading) {
    return (
      <section className="hospital-profile-page">
        <h2>Hospital Profile</h2>
        <p>Loading hospital profile...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="hospital-profile-page">
        <h2>Hospital Profile</h2>
        <p className="hospital-error">{error}</p>
      </section>
    );
  }

  const isVerified = hospital?.verificationStatus === "VERIFIED";

  return (
    <section className="hospital-profile-page">
      <div className="hospital-profile-heading">
        <div>
          <h1>Hospital Profile</h1>
          <p>View your registered hospital information.</p>
        </div>
      </div>

      <div className="hospital-profile-status">
        <div>
          <h3>Verification Status</h3>
          <p>
            {isVerified
              ? "Your hospital account has been verified."
              : hospital?.verificationStatus === "REJECTED"
                ? "Your hospital registration was rejected. Please contact the administrator for more information."
                : "Your hospital account is awaiting admin verification."}
          </p>
        </div>

        <span
          className={
            isVerified
              ? "hospital-profile-status-verified"
              : hospital?.verificationStatus === "REJECTED"
                ? "hospital-profile-status-rejected"
                : "hospital-profile-status-pending"
          }
        >
          {hospital?.verificationStatus || "UNKNOWN"}
        </span>
      </div>

      {hospital?.rejectionReason && (
        <div className="hospital-rejection-reason">
          <strong>Rejection Reason</strong>
          <p>{hospital.rejectionReason}</p>
        </div>
      )}

      <div className="hospital-profile-card">
        <h2>Hospital Information</h2>

        <div className="hospital-profile-grid">
          <div>
            <span>Hospital Name</span>
            <strong>{hospital?.hospitalName || "Not available"}</strong>
          </div>

          <div>
            <span>Hospital Type</span>
            <strong>{hospital?.hospitalType || "Not provided"}</strong>
          </div>

          <div>
            <span>Registration Number</span>
            <strong>{hospital?.registrationNumber || "Not available"}</strong>
          </div>

          <div>
            <span>Registration Authority</span>
            <strong>{hospital?.registrationAuthority || "Not provided"}</strong>
          </div>

          <div>
            <span>Official Email</span>
            <strong>{hospital?.officialEmail || "Not provided"}</strong>
          </div>

          <div>
            <span>Address</span>
            <strong>{hospital?.address || "Not provided"}</strong>
          </div>

          <div>
            <span>Locality</span>
            <strong>{hospital?.localityName || "Not provided"}</strong>
          </div>

          <div>
            <span>City</span>
            <strong>{hospital?.cityName || "Not provided"}</strong>
          </div>

          <div>
            <span>State</span>
            <strong>{hospital?.stateName || "Not provided"}</strong>
          </div>

          <div>
            <span>Pincode</span>
            <strong>{hospital?.pincode || "Not provided"}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HospitalProfile;
