function PublicFooter() {
  return (
    <footer className="public-footer">
      <div>
        <h3>BloodBridge</h3>
        <p>
          Connecting Hospitals. Empowering Donors. Saving Lives.
        </p>
      </div>

      <p className="footer-bottom">
        © {new Date().getFullYear()} BloodBridge. All rights reserved.
      </p>
    </footer>
  );
}

export default PublicFooter;