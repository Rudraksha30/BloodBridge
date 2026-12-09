import { useEffect, useState } from "react";

import { getHospitalProfile } from "../../services/hospitalService";
import CreateBloodRequest from "../../components/hospital/CreateBloodRequest";

import "../../styles/CreateBloodRequestPage.css";

function CreateBloodRequestPage() {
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
    return <div className="create-request-page">Loading...</div>;
  }

  if (error) {
    return <div className="create-request-page page-error">{error}</div>;
  }

  if (hospital?.verificationStatus !== "VERIFIED") {
    return (
      <div className="create-request-page">
        <h2>Create Blood Request</h2>

        <div className="request-access-message">
          <h3>Hospital Verification Required</h3>

          <p>
            You can create blood requests only after your hospital has been
            verified by the BloodBridge administrator.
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
    <div className="create-request-page">
      <CreateBloodRequest />
    </div>
  );
}

export default CreateBloodRequestPage;
