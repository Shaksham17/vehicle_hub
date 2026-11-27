import React from 'react';
import { motion } from 'framer-motion';
import { FaShieldAlt } from 'react-icons/fa';
import '../styles/Terms.css';

const Privacy = () => {
  return (
    <div className="terms-content privacy-content">
      <div className="terms-header">
        <h1>Privacy Policy</h1>
        <p>Last Updated: July 2026</p>
        <div className="terms-badge privacy-badge">
          <FaShieldAlt /> Your Privacy Matters
        </div>
      </div>

      <section className="terms-section">
        <h2>1. Introduction</h2>
        <p>
          VehicleHub ("we," "our," or "us") is committed to protecting your privacy. 
          This Privacy Policy explains how we collect, use, disclose, and safeguard 
          your information when you use our platform.
        </p>
      </section>

      <section className="terms-section">
        <h2>2. Information We Collect</h2>
        <h4>Personal Information:</h4>
        <ul>
          <li>Full name</li>
          <li>Email address</li>
          <li>Phone number</li>
          <li>Location data</li>
          <li>Profile photo</li>
        </ul>
        <h4>Vehicle Information:</h4>
        <ul>
          <li>Vehicle details and images</li>
          <li>Pricing and listing history</li>
        </ul>
        <h4>Technical Information:</h4>
        <ul>
          <li>IP address and device information</li>
          <li>Browser type and version</li>
          <li>Pages visited and interactions</li>
          <li>Cookies and similar technologies</li>
        </ul>
      </section>

      <section className="terms-section">
        <h2>3. How We Use Your Information</h2>
        <ul>
          <li>To create and manage your account</li>
          <li>To process vehicle listings and transactions</li>
          <li>To send you notifications and updates</li>
          <li>To improve our platform and user experience</li>
          <li>To prevent fraud and ensure security</li>
          <li>To comply with legal obligations</li>
        </ul>
      </section>

      <section className="terms-section">
        <h2>4. Data Sharing</h2>
        <p>We do not sell your personal information. We may share your data with:</p>
        <ul>
          <li><strong>Service Providers:</strong> Companies that help us operate our platform.</li>
          <li><strong>Legal Authorities:</strong> When required by law or to protect our rights.</li>
          <li><strong>Other Users:</strong> Information you choose to share publicly.</li>
        </ul>
      </section>

      <section className="terms-section">
        <h2>5. Data Security</h2>
        <ul>
          <li>We use industry-standard encryption (SSL/TLS) to protect your data.</li>
          <li>Passwords are hashed and securely stored.</li>
          <li>We monitor our systems for potential vulnerabilities.</li>
          <li>Access to user data is restricted to authorized personnel only.</li>
        </ul>
      </section>

      <section className="terms-section">
        <h2>6. Cookies</h2>
        <p>
          We use cookies to enhance your browsing experience. Cookies help us:
        </p>
        <ul>
          <li>Remember your preferences and settings.</li>
          <li>Analyze how you use our platform.</li>
          <li>Provide personalized content and ads.</li>
        </ul>
        <p>
          You can control cookie settings in your browser. However, disabling cookies 
          may affect platform functionality.
        </p>
      </section>

      <section className="terms-section">
        <h2>7. Your Rights</h2>
        <p>You have the right to:</p>
        <ul>
          <li>Access your personal data</li>
          <li>Correct inaccurate data</li>
          <li>Request deletion of your data</li>
          <li>Opt-out of marketing communications</li>
          <li>Export your data</li>
        </ul>
        <p>To exercise these rights, please contact us at <strong>privacy@vehiclehub.com</strong></p>
      </section>

      <section className="terms-section">
        <h2>8. Data Retention</h2>
        <p>
          We retain your personal information only as long as necessary for the purposes 
          outlined in this policy. You may request deletion of your account at any time.
        </p>
      </section>

      <section className="terms-section">
        <h2>9. Third-Party Links</h2>
        <p>
          Our platform may contain links to third-party websites. We are not responsible 
          for their privacy practices. We encourage you to review their privacy policies.
        </p>
      </section>

      <section className="terms-section">
        <h2>10. Children's Privacy</h2>
        <p>
          VehicleHub is not intended for users under the age of 18. We do not knowingly 
          collect personal information from minors. If we discover we have, we will delete it.
        </p>
      </section>

      <section className="terms-section">
        <h2>11. Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy periodically. We will notify you of significant 
          changes through email or platform notifications. Continued use constitutes acceptance.
        </p>
      </section>

      <section className="terms-section">
        <h2>12. Contact Information</h2>
        <p>
          If you have questions about this Privacy Policy, please contact us:
          <br />
          <strong>Email:</strong> privacy@vehiclehub.com
          <br />
          <strong>Phone:</strong> +91 12345 67890
          <br />
          <strong>Address:</strong> VehicleHub HQ, Mumbai, India
        </p>
      </section>
    </div>
  );
};

export default Privacy;