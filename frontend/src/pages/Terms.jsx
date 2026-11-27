import React from 'react';
import { motion } from 'framer-motion';
import { FaCheckCircle } from 'react-icons/fa';
import '../styles/Terms.css';

const Terms = () => {
  return (
    <div className="terms-content">
      <div className="terms-header">
        <h1>Terms & Conditions</h1>
        <p>Last Updated: July 2026</p>
        <div className="terms-badge">
          <FaCheckCircle /> Effective Immediately
        </div>
      </div>

      <section className="terms-section">
        <h2>1. Acceptance of Terms</h2>
        <p>
          By using VehicleHub ("we," "our," or "us"), you agree to these Terms & Conditions. 
          If you do not agree, please do not use our services.
        </p>
      </section>

      <section className="terms-section">
        <h2>2. User Accounts</h2>
        <ul>
          <li>You must be at least 18 years old to create an account.</li>
          <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
          <li>You are solely responsible for all activities that occur under your account.</li>
          <li>You must provide accurate and complete information during registration.</li>
        </ul>
      </section>

      <section className="terms-section">
        <h2>3. Vehicle Listings</h2>
        <ul>
          <li>All vehicle listings must be accurate and truthful.</li>
          <li>You must have the legal right to sell any vehicle you list.</li>
          <li>Fake or misleading listings will be removed immediately.</li>
          <li>Vehicle prices and details must be clearly stated.</li>
          <li>You are responsible for keeping your listings up to date.</li>
        </ul>
      </section>

      <section className="terms-section">
        <h2>4. User Conduct</h2>
        <p>You agree not to:</p>
        <ul>
          <li>Post spam, fraudulent, or misleading content.</li>
          <li>Harass, abuse, or harm other users.</li>
          <li>Attempt to gain unauthorized access to our systems.</li>
          <li>Use our platform for illegal activities.</li>
          <li>Copy or scrape data from our website without permission.</li>
        </ul>
      </section>

      <section className="terms-section">
        <h2>5. Intellectual Property</h2>
        <p>
          All content on VehicleHub, including text, graphics, logos, and images, 
          is our property and is protected by copyright laws. You may not reproduce, 
          distribute, or create derivative works without our explicit permission.
        </p>
      </section>

      <section className="terms-section">
        <h2>6. Privacy & Data Protection</h2>
        <p>
          Your privacy is important to us. Please review our Privacy Policy to understand 
          how we collect, use, and protect your personal information.
        </p>
      </section>

      <section className="terms-section">
        <h2>7. Transactions & Payments</h2>
        <ul>
          <li>VehicleHub is a marketplace platform connecting buyers and sellers.</li>
          <li>All transactions are between the buyer and seller directly.</li>
          <li>We do not guarantee the accuracy of listings or the quality of vehicles.</li>
          <li>Users are advised to conduct their own due diligence.</li>
        </ul>
      </section>

      <section className="terms-section">
        <h2>8. Termination</h2>
        <p>
          We reserve the right to suspend or terminate accounts that violate these terms, 
          without prior notice. You may also delete your account at any time.
        </p>
      </section>

      <section className="terms-section">
        <h2>9. Limitation of Liability</h2>
        <p>
          VehicleHub is not liable for any direct, indirect, incidental, or consequential 
          damages arising from your use of our platform. We provide our services "as is" 
          without warranties of any kind.
        </p>
      </section>

      <section className="terms-section">
        <h2>10. Changes to Terms</h2>
        <p>
          We may update these terms periodically. Continued use of our platform constitutes 
          acceptance of the updated terms. Please check this page regularly for changes.
        </p>
      </section>

      <section className="terms-section">
        <h2>11. Contact Us</h2>
        <p>
          If you have questions about these terms, please contact us at:
          <br />
          <strong>Email:</strong> support@vehiclehub.com
          <br />
          <strong>Phone:</strong> +91 12345 67890
        </p>
      </section>
    </div>
  );
};

export default Terms;