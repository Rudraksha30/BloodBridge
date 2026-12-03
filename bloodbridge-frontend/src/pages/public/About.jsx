import { Heart, Users, Hospital, ShieldCheck } from "lucide-react";

function About() {
  return (
    <div className="info-page">
      <section className="info-hero">
        <span>About BloodBridge</span>
        <h1>Bringing Donors and Hospitals Together</h1>
        <p>
          BloodBridge is an emergency blood donation and donor
          management platform designed to make connections easier
          when every second matters.
        </p>
      </section>

      <section className="about-content">
        <div>
          <h2>Our Mission</h2>
          <p>
            Our mission is to help hospitals connect with registered
            blood donors through a simple and reliable platform.
            We aim to make emergency blood requests easier to manage
            and help donors contribute when they are needed.
          </p>
        </div>

        <div>
          <h2>How BloodBridge Works</h2>
          <div className="about-features">
            <div>
              <Users size={30} />
              <h3>Registered Donors</h3>
              <p>Donors create profiles and manage their availability.</p>
            </div>

            <div>
              <Hospital size={30} />
              <h3>Verified Hospitals</h3>
              <p>Verified hospitals can create emergency blood requests.</p>
            </div>

            <div>
              <Heart size={30} />
              <h3>Donor Connections</h3>
              <p>Matching donors can respond to blood requests.</p>
            </div>

            <div>
              <ShieldCheck size={30} />
              <h3>Admin Monitoring</h3>
              <p>Administrators help maintain platform reliability.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;