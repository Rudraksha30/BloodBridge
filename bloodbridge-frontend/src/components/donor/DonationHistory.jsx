import { useEffect, useState } from "react";
import { getDonationHistory } from "../../services/donationHistoryService";

import "../../styles/DonationHistory.css";

function DonationHistory() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getDonationHistory();
        setDonations(data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your donation history.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const formatDate = (dateValue) => {
    if (!dateValue) return "Not available";

    return new Date(`${dateValue}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <section className="donor-dashboard-section">
        <h2>Donation History</h2>
        <p>Loading your donation history...</p>
      </section>
    );
  }

  return (
    <section className="donor-dashboard-section">
      <div className="donation-history-heading">
        <div>
          <h2>My Donation History</h2>
          <p>Records of your verified BloodBridge donations.</p>
        </div>

        <span className="donation-history-count">
          {donations.length} Donations
        </span>
      </div>

      {error && <p className="form-error">{error}</p>}

      {!error && donations.length === 0 && (
        <div className="empty-donation-history">
          <h3>No donation history yet</h3>
          <p>
            Your successfully completed BloodBridge donations will appear here.
          </p>
        </div>
      )}

      <div className="donation-history-list">
        {[...donations]
          .sort((a, b) => {
            const dateDifference =
              new Date(b.donationDate) - new Date(a.donationDate);

            if (dateDifference !== 0) {
              return dateDifference;
            }

            // Same date: newest donation ID first
            return b.donationId - a.donationId;
          })
          .map((donation) => (
            <article
              className="donation-history-card"
              key={donation.donationId}
            >
              <div className="donation-history-card-header">
                <div>
                  <h3>{donation.hospitalName}</h3>
                  <p>Donation #{donation.donationId}</p>
                </div>

                <span className="donation-verified-status">
                  {donation.verificationStatus}
                </span>
              </div>

              <div className="donation-history-details">
                <div>
                  <span>Blood Group</span>
                  <strong>{donation.bloodGroup}</strong>
                </div>

                <div>
                  <span>Donation Date</span>
                  <strong>{formatDate(donation.donationDate)}</strong>
                </div>

                <div>
                  <span>Request ID</span>
                  <strong>{donation.requestId}</strong>
                </div>

                <div>
                  <span>Certificate Number</span>
                  <strong>
                    {donation.certificateNumber || "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Certificate Issued</span>
                  <strong>
                    {donation.certificateIssuedAt
                      ? new Date(donation.certificateIssuedAt).toLocaleString(
                          "en-IN",
                          {
                            dateStyle: "medium",
                            timeStyle: "short",
                          },
                        )
                      : "Not available"}
                  </strong>
                </div>
              </div>

              {donation.certificateId ? (
                <p className="certificate-available-message">
                  Certificate record available
                </p>
              ) : (
                <p className="certificate-pending-message">
                  Certificate not available for this donation.
                </p>
              )}
            </article>
          ))}
      </div>
    </section>
  );
}

export default DonationHistory;
