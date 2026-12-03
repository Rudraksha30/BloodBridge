import { useState } from "react";
import { createBloodRequest } from "../../services/bloodRequestService";

import "../../styles/CreateBloodRequest.css";

function getLocalDateTime() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;

  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

function CreateBloodRequest() {
  const [formData, setFormData] = useState({
    bloodGroup: "",
    unitsRequired: "1",
    priority: "",
    requiredBy: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccess("");
    setError("");

    if (!formData.bloodGroup || !formData.priority || !formData.requiredBy) {
      setError("Please complete all fields.");
      return;
    }

    if (Number(formData.unitsRequired) < 1) {
      setError("At least one unit is required.");
      return;
    }

    if (new Date(formData.requiredBy) <= new Date()) {
      setError("Required-by date and time must be in the future.");
      return;
    }

    const requestData = {
      bloodGroup: formData.bloodGroup,
      unitsRequired: Number(formData.unitsRequired),
      priority: formData.priority,
      requiredBy: formData.requiredBy,
    };

    setLoading(true);

    try {
      const result = await createBloodRequest(requestData);

      setSuccess(
        `Blood request created successfully! Request ID: ${
          result.requestId ?? "Created"
        }`,
      );

      setFormData({
        bloodGroup: "",
        unitsRequired: "1",
        priority: "",
        requiredBy: "",
      });
    } catch (err) {
      const responseData = err.response?.data;

      setError(
        responseData?.message ||
          responseData?.error ||
          "Unable to create blood request. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="create-blood-request">
      <h2>Create Blood Request</h2>

      <p className="request-description">
        Enter the blood requirement details to find potential donors.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="request-form-grid">
          <div className="request-form-group">
            <label htmlFor="bloodGroup">Blood Group</label>

            <select
              id="bloodGroup"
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
          </div>

          <div className="request-form-group">
            <label htmlFor="unitsRequired">Units Required</label>

            <input
              type="number"
              id="unitsRequired"
              name="unitsRequired"
              min="1"
              step="1"
              value={formData.unitsRequired}
              onChange={handleChange}
              required
            />
          </div>

          <div className="request-form-group">
            <label htmlFor="priority">Priority</label>

            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              required
            >
              <option value="">Select priority</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>

          <div className="request-form-group">
            <label htmlFor="requiredBy">Required By</label>

            <input
              type="datetime-local"
              id="requiredBy"
              name="requiredBy"
              min={getLocalDateTime()}
              value={formData.requiredBy}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {error && <p className="request-error">{error}</p>}
        {success && <p className="request-success">{success}</p>}

        <button
          type="submit"
          className="create-request-button"
          disabled={loading}
        >
          {loading ? "Creating Request..." : "Create Blood Request"}
        </button>
      </form>
    </section>
  );
}

export default CreateBloodRequest;
