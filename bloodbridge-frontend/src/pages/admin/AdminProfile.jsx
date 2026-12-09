import { useEffect, useState } from "react";
import { User, Lock, Save, RefreshCw } from "lucide-react";
import {
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from "../../services/adminService";
import "../../styles/AdminProfile.css";

function AdminProfile() {
  const [profile, setProfile] = useState({
    userId: "",
    fullName: "",
    email: "",
    phoneNumber: "",
    role: "",
    accountStatus: "",
  });

  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const loadProfile = async () => {
    try {
      setProfileLoading(true);
      setProfileError("");

      const data = await getAdminProfile();
      setProfile(data);
    } catch (error) {
      setProfileError(
        error.response?.data?.message || "Unable to load admin profile.",
      );
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setProfileMessage("");
    setProfileError("");

    if (!profile.fullName.trim()) {
      setProfileError("Full name is required.");
      return;
    }

    try {
      setProfileSaving(true);

      const updatedProfile = await updateAdminProfile({
        fullName: profile.fullName,
        phoneNumber: profile.phoneNumber,
      });

      setProfile(updatedProfile);
      setProfileMessage("Profile updated successfully.");
    } catch (error) {
      setProfileError(
        error.response?.data?.message || "Unable to update profile.",
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    const passwordPattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S+$/;

    if (!passwordPattern.test(passwordData.newPassword)) {
      setPasswordError(
        "Password must contain uppercase, lowercase, a number and a special character, with no spaces.",
      );
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    try {
      setPasswordSaving(true);

      const response = await changeAdminPassword(passwordData);

      setPasswordMessage(response.message || "Password changed successfully.");

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setPasswordError(
        error.response?.data?.message || "Unable to change password.",
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  if (profileLoading) {
    return (
      <div className="admin-profile-loading">
        <RefreshCw size={22} className="admin-profile-spinner" />
        <p>Loading administrator profile...</p>
      </div>
    );
  }

  return (
    <div className="admin-profile-page">
      {/* PAGE HEADER */}
      <div className="admin-profile-heading">
        <div>
          <p className="admin-profile-subtitle">ADMINISTRATION / ACCOUNT</p>

          <h1>My Profile</h1>

          <p>Manage your administrator account and security settings.</p>
        </div>
      </div>

      <div className="admin-profile-grid">
        {/* PERSONAL INFORMATION */}
        <section className="admin-profile-card">
          <div className="admin-profile-card-heading">
            <div className="admin-profile-icon">
              <User size={22} />
            </div>

            <div>
              <h2>Personal Information</h2>
              <p>View and update your account details.</p>
            </div>
          </div>

          {profileError && (
            <div className="admin-profile-message error">{profileError}</div>
          )}

          {profileMessage && (
            <div className="admin-profile-message success">
              {profileMessage}
            </div>
          )}

          <form onSubmit={handleProfileSubmit}>
            <div className="admin-profile-field">
              <label>Administrator ID</label>
              <input value={profile.userId ?? ""} disabled />
            </div>

            <div className="admin-profile-field">
              <label>Full Name</label>
              <input
                type="text"
                name="fullName"
                value={profile.fullName ?? ""}
                onChange={handleProfileChange}
                maxLength={100}
                required
              />
            </div>

            <div className="admin-profile-field">
              <label>Email Address</label>
              <input type="email" value={profile.email ?? ""} disabled />
              <small>Email address cannot be changed.</small>
            </div>

            <div className="admin-profile-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phoneNumber"
                value={profile.phoneNumber ?? ""}
                onChange={handleProfileChange}
                maxLength={15}
                placeholder="Enter phone number"
              />
            </div>

            <div className="admin-profile-field">
              <label>Role</label>
              <input value={profile.role ?? ""} disabled />
            </div>

            <div className="admin-profile-field">
              <label>Account Status</label>
              <input value={profile.accountStatus ?? ""} disabled />
            </div>

            <button
              type="submit"
              className="admin-profile-submit"
              disabled={profileSaving}
            >
              <Save size={17} />
              {profileSaving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        {/* CHANGE PASSWORD */}
        <section className="admin-profile-card">
          <div className="admin-profile-card-heading">
            <div className="admin-profile-icon">
              <Lock size={22} />
            </div>

            <div>
              <h2>Change Password</h2>
              <p>Keep your administrator account secure.</p>
            </div>
          </div>

          {passwordError && (
            <div className="admin-profile-message error">{passwordError}</div>
          )}

          {passwordMessage && (
            <div className="admin-profile-message success">
              {passwordMessage}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit}>
            <div className="admin-profile-field">
              <label>Current Password</label>
              <input
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter current password"
                autoComplete="current-password"
                required
              />
            </div>

            <div className="admin-profile-field">
              <label>New Password</label>
              <input
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                placeholder="Enter new password"
                autoComplete="new-password"
                required
              />
            </div>

            <div className="admin-profile-field">
              <label>Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Confirm new password"
                autoComplete="new-password"
                required
              />
            </div>

            <div className="admin-password-rules">
              <strong>Password requirements:</strong>
              <ul>
                <li>At least one uppercase letter</li>
                <li>At least one lowercase letter</li>
                <li>At least one number</li>
                <li>At least one special character</li>
                <li>No spaces</li>
              </ul>
            </div>

            <button
              type="submit"
              className="admin-profile-submit"
              disabled={passwordSaving}
            >
              <Lock size={17} />
              {passwordSaving ? "Updating..." : "Change Password"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default AdminProfile;
