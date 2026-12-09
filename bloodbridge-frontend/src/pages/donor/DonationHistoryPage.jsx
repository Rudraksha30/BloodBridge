import DonationHistory from "../../components/donor/DonationHistory";

function DonationHistoryPage() {
  return (
    <div className="dashboard-page">
      <header className="donor-dashboard-header">
        <div>
          <p className="dashboard-eyebrow">DONOR PORTAL</p>
          <h1>Donation History</h1>
          <p>View your completed blood donations and certificates.</p>
        </div>
      </header>

      <DonationHistory />
    </div>
  );
}

export default DonationHistoryPage;
