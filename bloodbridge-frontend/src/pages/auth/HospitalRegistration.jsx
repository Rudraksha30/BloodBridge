import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import LocationSelector from "../../components/common/LocationSelector";
import { registerHospital } from "../../services/authService";

function HospitalRegistration() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    hospitalName: "",
    registrationNumber: "",
    registrationAuthority: "",
    hospitalType: "",
    officialEmail: "",
    address: "",
    localityId: "",
    pincode: "",
    verificationDocument: "",
  });

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const [fieldErrors, setFieldErrors] = useState({
    password: "",
    confirmPassword: "",
    localityId: "",
  });

  function validatePassword(password) {
    const passwordPattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9])\S{8,100}$/;

    if (!password) {
      return "Password is required.";
    }

    if (!passwordPattern.test(password)) {
      return "Use at least 8 characters with uppercase, lowercase, number and special character. No spaces allowed.";
    }

    return "";
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setFormError("");

    if (name === "password") {
      setFieldErrors((previousErrors) => ({
        ...previousErrors,
        password: value ? validatePassword(value) : "",
        confirmPassword:
          formData.confirmPassword && value !== formData.confirmPassword
            ? "Passwords do not match."
            : "",
      }));
    }

    if (name === "confirmPassword") {
      setFieldErrors((previousErrors) => ({
        ...previousErrors,
        confirmPassword:
          value !== formData.password ? "Passwords do not match." : "",
      }));
    }
  }

  function handlePasswordBlur() {
    setFieldErrors((previousErrors) => ({
      ...previousErrors,
      password: validatePassword(formData.password),
    }));
  }

  function handleConfirmPasswordBlur() {
    setFieldErrors((previousErrors) => ({
      ...previousErrors,
      confirmPassword:
        formData.password !== formData.confirmPassword
          ? "Passwords do not match."
          : "",
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setFormError("");

    const passwordError = validatePassword(formData.password);

    const confirmPasswordError =
      formData.password !== formData.confirmPassword
        ? "Passwords do not match."
        : "";

    const localityError = !formData.localityId
      ? "Please select the hospital locality."
      : "";

    setFieldErrors({
      password: passwordError,
      confirmPassword: confirmPasswordError,
      localityId: localityError,
    });

    if (passwordError || confirmPasswordError || localityError) {
      return;
    }

    const hospitalData = {
      fullName: formData.fullName,
      email: formData.email,
      password: formData.password,
      phoneNumber: formData.phoneNumber,
      hospitalName: formData.hospitalName,
      registrationNumber: formData.registrationNumber,
      registrationAuthority: formData.registrationAuthority,
      hospitalType: formData.hospitalType,
      officialEmail: formData.officialEmail,
      address: formData.address,
      localityId: Number(formData.localityId),
      pincode: formData.pincode,
      verificationDocument: formData.verificationDocument,
    };

    try {
      setLoading(true);

      const response = await registerHospital(hospitalData);

      alert(
        response.message ||
          "Hospital registration successful. Awaiting admin verification.",
      );

      // Hospitals must log in separately after registration.
      navigate("/login");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Hospital registration failed. Please try again.";

      if (
        errorMessage.toLowerCase().includes("email") ||
        errorMessage.toLowerCase().includes("already exists")
      ) {
        setFormError("");
        setFieldErrors((previousErrors) => ({
          ...previousErrors,
          email: errorMessage,
        }));
      } else {
        setFormError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="registration-card">
        <div className="auth-heading">
          <span className="auth-icon">B</span>
          <h1>Hospital Registration</h1>
          <p>Register your hospital with BloodBridge.</p>
        </div>

        <form className="registration-form" onSubmit={handleSubmit}>
          <h3>Account Details</h3>

          <label>Contact Person Name</label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            maxLength="100"
            placeholder="Enter contact person's name"
            required
          />

          <label>Account Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            maxLength="150"
            placeholder="Enter account email"
            required
          />
          {fieldErrors.email && (
            <p className="field-error">{fieldErrors.email}</p>
          )}

          <label>Phone Number</label>
          <input
            type="tel"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleChange}
            pattern="[0-9]{10,15}"
            title="Enter 10 to 15 digits without spaces."
            placeholder="Enter contact number"
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            onBlur={handlePasswordBlur}
            maxLength="100"
            placeholder="Create a password"
            required
          />
          {fieldErrors.password && (
            <p className="field-error">{fieldErrors.password}</p>
          )}

          <label>Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            onBlur={handleConfirmPasswordBlur}
            placeholder="Re-enter your password"
            required
          />
          {fieldErrors.confirmPassword && (
            <p className="field-error">{fieldErrors.confirmPassword}</p>
          )}

          <h3>Hospital Details</h3>

          <label>Hospital Name</label>
          <input
            type="text"
            name="hospitalName"
            value={formData.hospitalName}
            onChange={handleChange}
            maxLength="150"
            placeholder="Enter hospital name"
            required
          />

          <label>Registration Number</label>
          <input
            type="text"
            name="registrationNumber"
            value={formData.registrationNumber}
            onChange={handleChange}
            maxLength="100"
            placeholder="Enter registration number"
            required
          />

          <label>Registration Authority</label>
          <input
            type="text"
            name="registrationAuthority"
            value={formData.registrationAuthority}
            onChange={handleChange}
            maxLength="150"
            placeholder="Enter registration authority"
            required
          />

          <label>Hospital Type</label>
          <select
            name="hospitalType"
            value={formData.hospitalType}
            onChange={handleChange}
            required
          >
            <option value="">Select hospital type</option>
            <option value="Government">Government</option>
            <option value="Private">Private</option>
            <option value="Trust">Trust</option>
            <option value="Other">Other</option>
          </select>

          <label>Official Email</label>
          <input
            type="email"
            name="officialEmail"
            value={formData.officialEmail}
            onChange={handleChange}
            maxLength="150"
            placeholder="Enter hospital official email"
            required
          />

          <h3>Hospital Address</h3>

          <label>Street Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            maxLength="255"
            rows="3"
            placeholder="Enter building name, street, area and other address details"
            required
          />

          <LocationSelector
            onLocalityChange={(localityId) => {
              setFormData((previousData) => ({
                ...previousData,
                localityId: localityId,
              }));

              setFieldErrors((previousErrors) => ({
                ...previousErrors,
                localityId: "",
              }));
            }}
          />

          {fieldErrors.localityId && (
            <p className="field-error">{fieldErrors.localityId}</p>
          )}

          <label>PIN Code (Optional)</label>
          <input
            type="text"
            name="pincode"
            value={formData.pincode}
            onChange={handleChange}
            pattern="[0-9]{6}"
            maxLength="6"
            title="Enter exactly 6 digits."
            placeholder="Enter 6-digit PIN code"
          />

          <h3>Verification Details</h3>

          <label>Verification Document Reference</label>
          <input
            type="text"
            name="verificationDocument"
            value={formData.verificationDocument}
            onChange={handleChange}
            maxLength="255"
            placeholder="Enter document reference"
            required
          />

          {formError && <p className="form-error">{formError}</p>}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? "Registering..." : "Submit Hospital Registration"}
          </button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

export default HospitalRegistration;
