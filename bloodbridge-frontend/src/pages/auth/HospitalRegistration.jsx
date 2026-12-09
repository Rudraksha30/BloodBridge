import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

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

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    localityId: "",
  });

  function validateFullName(fullName) {
    const trimmedName = fullName.trim();

    if (trimmedName.length < 4) {
      return "Name must be at least 4 characters.";
    }

    if (!/^[A-Za-z]+(?:\s+[A-Za-z]+)*$/.test(trimmedName)) {
      return "Name can contain only letters and spaces.";
    }

    return "";
  }

  function validatePhoneNumber(phoneNumber) {
    if (!phoneNumber) {
      return "Phone number is required.";
    }

    const phonePattern = /^[6-9][0-9]{9}$/;

    if (!phonePattern.test(phoneNumber)) {
      return "Enter a valid 10-digit Indian mobile number starting with 6–9.";
    }

    return "";
  }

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

    if (name === "fullName") {
      setFieldErrors((previousErrors) => ({
        ...previousErrors,
        fullName: value ? validateFullName(value) : "",
      }));
    }

    if (name === "phoneNumber") {
      setFieldErrors((previousErrors) => ({
        ...previousErrors,
        phoneNumber: value ? validatePhoneNumber(value) : "",
      }));
    }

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

    if (name === "email") {
      setFieldErrors((previousErrors) => ({
        ...previousErrors,
        email: "",
      }));
    }
  }

  function handleFullNameBlur() {
    setFieldErrors((previousErrors) => ({
      ...previousErrors,
      fullName: validateFullName(formData.fullName),
    }));
  }

  function handlePhoneNumberBlur() {
    setFieldErrors((previousErrors) => ({
      ...previousErrors,
      phoneNumber: validatePhoneNumber(formData.phoneNumber),
    }));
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

    const fullNameError = validateFullName(formData.fullName);
    const phoneNumberError = validatePhoneNumber(formData.phoneNumber);
    const passwordError = validatePassword(formData.password);

    const confirmPasswordError =
      formData.password !== formData.confirmPassword
        ? "Passwords do not match."
        : "";

    const localityError = !formData.localityId
      ? "Please select the hospital locality."
      : "";

    setFieldErrors((previousErrors) => ({
      ...previousErrors,
      fullName: fullNameError,
      phoneNumber: phoneNumberError,
      password: passwordError,
      confirmPassword: confirmPasswordError,
      localityId: localityError,
    }));

    if (
      fullNameError ||
      phoneNumberError ||
      passwordError ||
      confirmPasswordError ||
      localityError
    ) {
      return;
    }

    const hospitalData = {
      fullName: formData.fullName.trim(),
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

  const passwordToggleStyle = {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    padding: "4px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    color: "#777",
  };

  const passwordInputStyle = {
    width: "100%",
    paddingRight: "42px",
  };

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
            onBlur={handleFullNameBlur}
            maxLength="100"
            placeholder="Enter contact person's name"
            required
          />
          {fieldErrors.fullName && (
            <p className="field-error">{fieldErrors.fullName}</p>
          )}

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
            onBlur={handlePhoneNumberBlur}
            maxLength="10"
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            title="Enter a valid 10-digit Indian mobile number starting with 6–9."
            placeholder="Enter contact number"
            required
          />
          {fieldErrors.phoneNumber && (
            <p className="field-error">{fieldErrors.phoneNumber}</p>
          )}

          <label>Password</label>
          <div style={{ position: "relative", width: "100%" }}>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handlePasswordBlur}
              maxLength="100"
              placeholder="Create a password"
              style={passwordInputStyle}
              required
            />

            <button
              type="button"
              style={passwordToggleStyle}
              onClick={() => setShowPassword((previous) => !previous)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {fieldErrors.password && (
            <p className="field-error">{fieldErrors.password}</p>
          )}

          <label>Confirm Password</label>
          <div style={{ position: "relative", width: "100%" }}>
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              onBlur={handleConfirmPasswordBlur}
              placeholder="Re-enter your password"
              style={passwordInputStyle}
              required
            />

            <button
              type="button"
              style={passwordToggleStyle}
              onClick={() => setShowConfirmPassword((previous) => !previous)}
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              title={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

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
