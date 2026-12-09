import { useEffect, useState } from "react";

import { getHospitalProfile } from "../../services/hospitalService";
import MyBloodRequests from "../../components/hospital/MyBloodRequests";

import "../../styles/MyBloodRequestsPage.css";

function MyBloodRequestsPage() {
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHospitalProfile = async () => {
      try {
        const data = await getHospitalProfile();
        setHospital(data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load hospital information.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHospitalProfile();
  }, []);

  if (loading) {
    return (
      <div className="my-requests-page">Loading hospital information...</div>
    );
  }

  if (error) {
    return (
      <div className="my-requests-page my-requests-page-error">{error}</div>
    );
  }

  if (hospital?.verificationStatus !== "VERIFIED") {
    return (
      <div className="my-requests-page">
        <h2>My Blood Requests</h2>

        <div className="my-requests-access-message">
          <h3>Hospital Verification Required</h3>

          <p>
            Your hospital must be verified by the BloodBridge administrator
            before you can manage blood requests.
          </p>

          <p>
            Current status:{" "}
            <strong>{hospital?.verificationStatus || "UNKNOWN"}</strong>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-requests-page">
      <MyBloodRequests />
    </div>
  );
}

export default MyBloodRequestsPage;
