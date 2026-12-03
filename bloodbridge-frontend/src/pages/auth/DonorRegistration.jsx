import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import LocationSelector from "../../components/common/LocationSelector";
import { registerDonor } from "../../services/authService";

function DonorRegistration() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    dateOfBirth: "",
    bloodGroup: "",
    weightKg: "",
    heightFeet: "",
    heightInches: "",
    localityId: "",
    pincode: "",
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
      ? "Please select your locality."
      : "";

    setFieldErrors({
      password: passwordError,
      confirmPassword: confirmPasswordError,
      localityId: localityError,
    });

    if (passwordError || confirmPasswordError || localityError) {
      return;
    }

    // Convert feet and inches into centimetres.
    const heightCm =
      Number(formData.heightFeet) * 30.48 +
      Number(formData.heightInches) * 2.54;

    const donorData = {
      fullName: formData.fullName,
      email: formData.email,
      password: formData.password,
      phoneNumber: formData.phoneNumber,
      dateOfBirth: formData.dateOfBirth,
      bloodGroup: formData.bloodGroup,
      weightKg: Number(formData.weightKg),
      heightCm: Number(heightCm.toFixed(2)),
      localityId: Number(formData.localityId),
      pincode: formData.pincode,
    };

    try {
      setLoading(true);

      const response = await registerDonor(donorData);

      alert(response.message || "Donor registration successful!");

      // Donors must log in separately after registration.
      navigate("/login");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Donor registration failed. Please try again.";

      // Show duplicate email errors below the email field.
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
          <h1>Donor Registration</h1>
          <p>Create your BloodBridge donor account.</p>
        </div>

        <form className="registration-form" onSubmit={handleSubmit}>
          <h3>Account Details</h3>

          <label>Full Name</label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            maxLength="100"
            placeholder="Enter your full name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            maxLength="150"
            placeholder="Enter your email"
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
            placeholder="Enter your phone number"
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

          <h3>Donor Details</h3>

          <label>Date of Birth</label>
          <input
            type="date"
            name="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={handleChange}
            max={new Date().toISOString().split("T")[0]}
            required
          />

          <label>Blood Group</label>
          <select
            name="bloodGroup"
            value={formData.bloodGroup}
            onChange={handleChange}
            required
          >
            <option value="">Select blood group</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
          </select>

          <label>Weight (kg)</label>
          <input
            type="number"
            name="weightKg"
            value={formData.weightKg}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            placeholder="Enter your weight in kg"
            required
          />

          <label>Height</label>
          <div className="height-inputs">
            <div>
              <input
                type="number"
                name="heightFeet"
                value={formData.heightFeet}
                onChange={handleChange}
                min="0"
                max="8"
                placeholder="Feet"
                required
              />
              <span>Feet</span>
            </div>

            <div>
              <input
                type="number"
                name="heightInches"
                value={formData.heightInches}
                onChange={handleChange}
                min="0"
                max="11"
                placeholder="Inches"
                required
              />
              <span>Inches</span>
            </div>
          </div>

          <h3>Location Details</h3>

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

          {formError && <p className="form-error">{formError}</p>}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? "Registering..." : "Create Donor Account"}
          </button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

export default DonorRegistration;
