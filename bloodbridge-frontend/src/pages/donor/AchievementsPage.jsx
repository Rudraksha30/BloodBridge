import { useEffect, useState } from "react";
import { Award, Download, FileText, Medal, Trophy } from "lucide-react";

import { getDonationHistory } from "../../services/donationHistoryService";
import { downloadCertificate } from "../../services/certificateService";
import { getMyBadges } from "../../services/donorBadgeService";

import "../../styles/AchievementsPage.css";

function AchievementsPage() {
  const [donations, setDonations] = useState([]);
  const [badges, setBadges] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [badgeError, setBadgeError] = useState("");

  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadError, setDownloadError] = useState("");

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const results = await Promise.allSettled([
          getDonationHistory(),
          getMyBadges(),
        ]);

        if (results[0].status === "fulfilled") {
          setDonations(results[0].value);
        } else {
          setError("Unable to load your donation certificates.");
        }

        if (results[1].status === "fulfilled") {
          setBadges(results[1].value);
        } else {
          setBadgeError("Unable to load your earned badges.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAchievements();
  }, []);

  const formatDate = (dateValue) => {
    if (!dateValue) return "Not available";

    return new Date(dateValue).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleDownload = async (donation) => {
    try {
      setDownloadError("");
      setDownloadingId(donation.certificateId);

      const pdfBlob = await downloadCertificate(donation.certificateId);

      const fileUrl = window.URL.createObjectURL(
        new Blob([pdfBlob], { type: "application/pdf" }),
      );

      const link = document.createElement("a");

      link.href = fileUrl;
      link.download = `BloodBridge-Certificate-${donation.certificateNumber}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(fileUrl);
    } catch (err) {
      setDownloadError(
        "Unable to download this certificate. Please try again.",
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const certificates = donations.filter((donation) => donation.certificateId);

  if (loading) {
    return (
      <section className="donor-dashboard-section">
        <h2>Achievements & Certificates</h2>
        <p>Loading your achievements...</p>
      </section>
    );
  }

  return (
    <section className="donor-dashboard-section achievements-page">
      <div className="achievements-heading">
        <div>
          <h2>Achievements & Certificates</h2>
          <p>Your BloodBridge donation certificates and milestones.</p>
        </div>
      </div>

      {/* Achievements Summary */}
      <div className="achievements-summary">
        <a href="#certificates" className="achievement-summary-card">
          <div className="achievement-summary-icon">
            <FileText size={23} />
          </div>

          <div>
            <span>Certificates Earned</span>
            <strong>{certificates.length}</strong>
          </div>
        </a>

        <a href="#earned-badges" className="achievement-summary-card">
          <div className="achievement-summary-icon">
            <Medal size={23} />
          </div>

          <div>
            <span>Badges Earned</span>
            <strong>{badges.length}</strong>
          </div>
        </a>
      </div>

      {/* Certificates Section */}
      <div className="achievement-section" id="certificates">
        <div className="achievement-section-heading">
          <div>
            <h3>
              <FileText size={20} />
              My Certificates
            </h3>
            <p>Download certificates for your verified donations.</p>
          </div>

          <span>{certificates.length}</span>
        </div>

        {error && <p className="form-error">{error}</p>}

        {!error && (
          <>
            {downloadError && <p className="form-error">{downloadError}</p>}

            {certificates.length === 0 ? (
              <div className="achievement-empty-state">
                <FileText size={32} />
                <h4>No certificates yet</h4>
                <p>
                  Certificates will appear here after a hospital verifies your
                  successful BloodBridge donation.
                </p>
              </div>
            ) : (
              <div className="certificate-list">
                {certificates.map((donation) => (
                  <article
                    className="certificate-card"
                    key={donation.certificateId}
                  >
                    <div className="certificate-card-icon">
                      <Award size={25} />
                    </div>

                    <div className="certificate-card-info">
                      <h4>BloodBridge Certificate</h4>

                      <p>{donation.certificateNumber}</p>

                      <span>
                        {donation.hospitalName}
                        {" · "}
                        {formatDate(donation.donationDate)}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="certificate-download-button"
                      onClick={() => handleDownload(donation)}
                      disabled={downloadingId === donation.certificateId}
                    >
                      <Download size={17} />

                      {downloadingId === donation.certificateId
                        ? "Downloading..."
                        : "Download PDF"}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Badges Section */}
      <div className="achievement-section" id="earned-badges">
        <div className="achievement-section-heading">
          <div>
            <h3>
              <Medal size={20} />
              My Badges
            </h3>
            <p>Recognition for reaching donation milestones.</p>
          </div>

          <span>{badges.length}</span>
        </div>

        {badgeError ? (
          <p className="form-error">{badgeError}</p>
        ) : badges.length === 0 ? (
          <div className="achievement-empty-state">
            <Award size={32} />
            <h4>No badges earned yet</h4>
            <p>
              Complete verified BloodBridge donations to unlock milestone
              badges.
            </p>
          </div>
        ) : (
          <div className="earned-badges-list">
            {badges.map((badge) => (
              <article className="earned-badge-card" key={badge.donorBadgeId}>
                <div className="earned-badge-icon">
                  <Trophy size={27} />
                </div>

                <div className="earned-badge-info">
                  <h4>{badge.badgeName}</h4>

                  <p>{badge.description}</p>

                  <span>
                    {badge.donationMilestone} verified{" "}
                    {badge.donationMilestone === 1 ? "donation" : "donations"}
                  </span>

                  <small>Earned on {formatDate(badge.earnedAt)}</small>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default AchievementsPage;
