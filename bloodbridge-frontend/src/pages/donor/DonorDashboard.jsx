import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import { getDonorProfile } from "../../services/donorService";
import { getMyInvitations } from "../../services/donorInvitationService";
import { getDonationHistory } from "../../services/donationHistoryService";

import {
  UserRound,
  Mail,
  Droplet,
  ShieldCheck,
  ArrowRight,
  HeartPulse,
  CalendarCheck,
} from "lucide-react";

import "../../styles/DonorDashboardHome.css";

// Keeps dashboard data available when navigating between pages
let cachedDashboardData = null;

function DonorDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [profile, setProfile] = useState(cachedDashboardData?.profile || null);

  const [activeInvitations, setActiveInvitations] = useState(
    cachedDashboardData?.activeInvitations ?? null,
  );

  const [donationCount, setDonationCount] = useState(
    cachedDashboardData?.donationCount ?? null,
  );

  const [loading, setLoading] = useState(!cachedDashboardData);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        const results = await Promise.allSettled([
          getDonorProfile(),
          getMyInvitations(),
          getDonationHistory(),
        ]);

        if (results[0].status === "rejected") {
          throw results[0].reason;
        }

        const newProfile = results[0].value;

        const now = new Date();

        const newActiveInvitations =
          results[1].status === "fulfilled"
            ? results[1].value.filter(
                (invitation) =>
                  invitation.requiredBy &&
                  new Date(invitation.requiredBy) > now,
              ).length
            : (cachedDashboardData?.activeInvitations ?? null);

        const newDonationCount =
          results[2].status === "fulfilled"
            ? results[2].value.length
            : (cachedDashboardData?.donationCount ?? null);

        const newData = {
          profile: newProfile,
          activeInvitations: newActiveInvitations,
          donationCount: newDonationCount,
        };

        cachedDashboardData = newData;

        if (isMounted) {
          setProfile(newData.profile);
          setActiveInvitations(newData.activeInvitations);
          setDonationCount(newData.donationCount);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.response?.data?.detail ||
              "Unable to load dashboard information.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = () => {
    cachedDashboardData = null;
    logout();
    navigate("/login", { replace: true });
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "No donation recorded";

    return new Date(`${dateValue}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const quickLinks = [
    {
      title: "My Profile",
      description: "View your personal information and availability.",
      icon: UserRound,
      path: "/donor/profile",
    },
    {
      title: "My Invitations",
      description: "Review and respond to hospital invitations.",
      icon: Mail,
      path: "/donor/invitations",
    },
    {
      title: "Donation History",
      description: "View completed donations and certificates.",
      icon: Droplet,
      path: "/donor/donations",
    },
    {
      title: "Reliability",
      description: "Understand your reliability score and donor policy.",
      icon: ShieldCheck,
      path: "/donor/reliability",
    },
  ];

  if (loading) {
    return (
      <div className="donor-dashboard-page">
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="donor-dashboard-page">
        <h1>Donor Dashboard</h1>
        <p className="form-error">{error}</p>
        <button onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="donor-dashboard-page">
      {error && (
        <p className="form-error">
          Latest information could not be refreshed. Showing previously loaded
          data.
        </p>
      )}

      <header className="donor-welcome-banner">
        <div className="donor-welcome-content">
          <p className="donor-dashboard-eyebrow">BLOODBRIDGE DONOR PORTAL</p>

          <h1>Welcome back, {profile.fullName}!</h1>

          <p>
            Every donation can make a difference. Thank you for being a part of
            BloodBridge.
          </p>

          <div className="donor-welcome-status">
            <span
              className={`availability-indicator ${
                profile.availabilityStatus === "AVAILABLE"
                  ? "available"
                  : "unavailable"
              }`}
            >
              {profile.availabilityStatus || "NOT SET"}
            </span>

            <span>Current donor availability</span>
          </div>
        </div>

        <div className="donor-welcome-icon">
          <HeartPulse size={76} strokeWidth={1.5} />
        </div>
      </header>

      <section className="donor-dashboard-overview">
        <div className="donor-dashboard-section-heading">
          <h2>My Overview</h2>
          <p>A quick look at your donor activity.</p>
        </div>

        <div className="donor-overview-grid">
          <article className="donor-overview-card">
            <div className="donor-overview-icon red">
              <ShieldCheck size={24} />
            </div>
            <span>Reliability Score</span>
            <strong>{profile.reliabilityScore ?? 100}/100</strong>
            <p>Your current donor score</p>
          </article>

          <article className="donor-overview-card">
            <div className="donor-overview-icon blue">
              <Mail size={24} />
            </div>
            <span>Active Invitations</span>
            <strong>{activeInvitations ?? "—"}</strong>
            <p>Invitations with upcoming deadlines</p>
          </article>

          <article className="donor-overview-card">
            <div className="donor-overview-icon green">
              <Droplet size={24} />
            </div>
            <span>Recorded Donations</span>
            <strong>{donationCount ?? "—"}</strong>
            <p>Verified BloodBridge donations</p>
          </article>

          <article className="donor-overview-card">
            <div className="donor-overview-icon orange">
              <CalendarCheck size={24} />
            </div>
            <span>Last Donation</span>
            <strong className="donor-overview-date">
              {formatDate(profile.lastDonationDate)}
            </strong>
            <p>Most recent recorded donation</p>
          </article>
        </div>
      </section>

      <section className="donor-quick-access-section">
        <div className="donor-dashboard-section-heading">
          <h2>Quick Access</h2>
          <p>Everything you need to manage your donor account.</p>
        </div>

        <div className="donor-quick-access-grid">
          {quickLinks.map((item) => {
            const Icon = item.icon;

            return (
              <article className="donor-quick-access-card" key={item.path}>
                <div className="donor-quick-access-icon">
                  <Icon size={25} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <button onClick={() => navigate(item.path)}>
                  Open Section
                  <ArrowRight size={17} />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <div className="donor-dashboard-footer">
        <p>Thank you for being a part of BloodBridge.</p>
      </div>
    </div>
  );
}

export default DonorDashboard;
