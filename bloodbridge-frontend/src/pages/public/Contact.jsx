import { useState } from "react";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    alert("Contact form submitted successfully! (Demo only)");

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  }

  return (
    <div className="contact-page">
      <section className="info-hero">
        <span>Contact Us</span>
        <h1>We're Here to Help</h1>
        <p>
          Have a question or suggestion about BloodBridge?
          Send us a message.
        </p>
      </section>

      <section className="contact-content">
        <div className="contact-info">
          <h2>Get in Touch</h2>
          <p>
            Whether you are a donor, hospital, or visitor,
            we welcome your questions and feedback.
          </p>
          <div className="contact-note">
            <h3>BloodBridge</h3>
            <p>Connecting Hospitals. Empowering Donors. Saving Lives.</p>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <label>Your Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Subject</label>
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder="Enter subject"
            required
          />

          <label>Message</label>
          <textarea
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder="Write your message"
            rows="5"
            required
          />

          <button type="submit" className="primary-btn">
            Send Message
          </button>
        </form>
      </section>
    </div>
  );
}

export default Contact;