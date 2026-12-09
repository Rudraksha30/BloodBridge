import { useEffect, useState } from "react";
import { ShieldCheck, TrendingUp, TrendingDown, Info } from "lucide-react";

import { getDonorProfile } from "../../services/donorService";
import { getScoreHistory } from "../../services/scoreHistoryService";

import "../../styles/ReliabilityPage.css";

function ReliabilityPage() {
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    const fetchReliabilityData = async () => {
      try {
        const results = await Promise.allSettled([
          getDonorProfile(),
          getScoreHistory(),
        ]);

        if (results[0].status === "rejected") {
          throw results[0].reason;
        }

        setProfile(results[0].value);

        if (results[1].status === "fulfilled") {
          setHistory(results[1].value);
        } else {
          setHistoryError("Unable to load score history.");
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.detail ||
            "Unable to load reliability information.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReliabilityData();
  }, []);

  const score = profile?.reliabilityScore ?? 100;

  const getScoreCategory = (value) => {
    if (value >= 80) {
      return {
        title: "Normal",
        description: "Your reliability score is in the normal range.",
        className: "score-normal",
      };
    }

    if (value >= 60) {
      return {
        title: "Warning",
        description: "Please maintain consistent participation.",
        className: "score-warning",
      };
    }

    if (value >= 41) {
      return {
        title: "Admin Review",
        description: "Your account may require administrative review.",
        className: "score-review",
      };
    }

    return {
      title: "Critical Review",
      description:
        "Your score is in the critical range and requires administrative review.",
      className: "score-critical",
    };
  };

  const getReasonLabel = (reason) => {
    const reasons = {
      SUCCESSFUL_BLOODBRIDGE_DONATION: "Successful BloodBridge donation",
      NO_SHOW: "Failure to attend a confirmed donation",
      NO_RESPONSE_WITHIN_24_HOURS: "No explanation received within 24 hours",
      ADMIN_REJECTED_EXPLANATION: "No-show explanation rejected by admin",
    };

    return (
      reasons[reason] || (reason || "Score adjustment").replaceAll("_", " ")
    );
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    return new Date(dateValue).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (loading) {
    return (
      <div className="reliability-page">
        <p>Loading reliability information...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="reliability-page">
        <h1>My Reliability</h1>
        <p className="form-error">
          {error || "Unable to load donor information."}
        </p>
      </div>
    );
  }

  const category = getScoreCategory(score);

  return (
    <div className="reliability-page">
      <header className="reliability-header">
        <div>
          <p className="reliability-eyebrow">DONOR PORTAL</p>
          <h1>My Reliability</h1>
          <p>
            Understand your reliability score and track changes to your donor
            record.
          </p>
        </div>
        <div className="reliability-header-icon">
          <ShieldCheck size={48} />
        </div>
      </header>

      <section className="reliability-score-section">
        <div className="reliability-score-main">
          <div>
            <span className="reliability-section-label">
              CURRENT RELIABILITY SCORE
            </span>
            <h2>
              {score}
              <span>/100</span>
            </h2>
            <span className={`score-category ${category.className}`}>
              {category.title}
            </span>
            <p>{category.description}</p>
          </div>

          <div className="reliability-score-icon">
            <ShieldCheck size={65} />
          </div>
        </div>

        <div className="reliability-progress-track">
          <div
            className="reliability-progress-fill"
            style={{
              width: `${Math.min(100, Math.max(0, score))}%`,
            }}
          />
        </div>

        <p className="reliability-score-note">
          Your reliability score starts at 100 and can range from 0 to 100.
        </p>
      </section>

      <section className="reliability-history-section">
        <div className="reliability-section-heading">
          <div>
            <h2>Score History</h2>
            <p>Every recorded increase or decrease in your score.</p>
          </div>
          <span className="reliability-history-count">
            {history.length} Records
          </span>
        </div>

        {historyError && <p className="form-error">{historyError}</p>}

        {!historyError && history.length === 0 && (
          <div className="reliability-empty-history">
            <Info size={30} />
            <h3>No score changes recorded yet</h3>
            <p>
              When your reliability score changes, the reason, date, and
              previous and new scores will appear here.
            </p>
          </div>
        )}

        <div className="reliability-history-list">
          {history.map((item) => {
            const isPositive = item.changeAmount > 0;

            return (
              <article
                className="reliability-history-card"
                key={item.scoreHistoryId}
              >
                <div
                  className={`history-change-icon ${
                    isPositive ? "positive" : "negative"
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp size={22} />
                  ) : (
                    <TrendingDown size={22} />
                  )}
                </div>

                <div className="history-event-details">
                  <h3>{getReasonLabel(item.reason)}</h3>
                  <p>{formatDate(item.createdAt)}</p>
                  <span>
                    Score: {item.previousScore} → {item.newScore}
                  </span>
                </div>

                <strong
                  className={
                    isPositive ? "history-positive" : "history-negative"
                  }
                >
                  {isPositive ? "+" : ""}
                  {item.changeAmount}
                </strong>
              </article>
            );
          })}
        </div>
      </section>

      <section className="reliability-policy-section">
        <div className="reliability-section-heading">
          <div>
            <h2>Donor Participation & Reliability Policy</h2>
            <p>Understand how your participation affects your score.</p>
          </div>
        </div>

        <div className="reliability-policy-card">
          <h3>How you earn points</h3>
          <ul>
            <li>Your starting reliability score is 100 points.</li>
            <li>
              A successful, verified BloodBridge donation adds 5 points, up to a
              maximum of 100.
            </li>
          </ul>

          <h3>When points can be deducted</h3>
          <ul>
            <li>A confirmed no-show can result in a 10-point deduction.</li>
            <li>
              If your score is 80 or above, you receive a notification and have
              24 hours to submit an explanation.
            </li>
            <li>
              If an admin approves your explanation, no points are deducted.
            </li>
            <li>
              If an admin rejects your explanation, 10 points are deducted.
            </li>
            <li>
              If you do not respond within 24 hours, 10 points are deducted.
            </li>
            <li>
              If your score is below 80, the 10-point deduction is applied
              directly and you are notified.
            </li>
          </ul>

          <h3>What does not reduce your score?</h3>
          <ul>
            <li>Declining an invitation.</li>
            <li>Cancelling in advance.</li>
            <li>Medical deferral.</li>
            <li>An explanation approved by the admin.</li>
          </ul>

          <h3>Reliability score categories</h3>

          <div className="reliability-category-list">
            <div>
              <span className="category-dot normal-dot" />
              <strong>80–100:</strong> Normal
            </div>
            <div>
              <span className="category-dot warning-dot" />
              <strong>60–79:</strong> Warning
            </div>
            <div>
              <span className="category-dot review-dot" />
              <strong>41–59:</strong> Admin Review
            </div>
            <div>
              <span className="category-dot critical-dot" />
              <strong>0–40:</strong> Critical Review
            </div>
          </div>

          <p className="reliability-policy-note">
            A low score may lead to administrative review and possible account
            restrictions. Restrictions are not automatic. BloodBridge
            coordinates donors; medical eligibility and final donation clearance
            remain with qualified blood-bank professionals.
          </p>
        </div>
      </section>
    </div>
  );
}

export default ReliabilityPage;
