import { Link } from "react-router-dom";
import { Heart, Hospital, Users, ShieldCheck } from "lucide-react";

function Home() {
  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-label">Every Drop Counts</span>

          <h1>
            Be Someone's <span>Lifeline.</span>
          </h1>

          <p>
            BloodBridge connects blood donors with hospitals during
            emergencies. Together, we can make blood donation faster,
            easier, and more accessible.
          </p>

          <div className="hero-buttons">
            <Link to="/register/donor" className="primary-btn">
              Become a Donor
            </Link>

            <Link to="/register/hospital" className="secondary-btn">
              Register Hospital
            </Link>
          </div>
        </div>

        <div className="hero-image">
          <div className="hero-icon">
            <Heart size={100} strokeWidth={1.5} />
          </div>
          <p>Connecting Lives Through Blood Donation</p>
        </div>
      </section>

      <section className="features-section">
        <div className="section-heading">
          <span>Why BloodBridge?</span>
          <h2>Making Every Connection Count</h2>
          <p>
            A platform designed to bring donors and hospitals together
            when every second matters.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <Users size={35} />
            <h3>Find Donors</h3>
            <p>
              Help hospitals connect with registered donors based on
              blood group and location.
            </p>
          </div>

          <div className="feature-card">
            <Hospital size={35} />
            <h3>Hospital Network</h3>
            <p>
              Enable verified hospitals to create and manage emergency
              blood requests.
            </p>
          </div>

          <div className="feature-card">
            <ShieldCheck size={35} />
            <h3>Trusted Platform</h3>
            <p>
              Support a reliable donation network through hospital
              verification and donor management.
            </p>
          </div>
        </div>
      </section>

      <section className="home-cta">
        <h2>Your One Step Can Save a Life</h2>
        <p>
          Join BloodBridge and become part of a community that makes
          a difference.
        </p>
        <Link to="/register/donor" className="primary-btn">
          Join BloodBridge
        </Link>
      </section>
    </div>
  );
}

export default Home;