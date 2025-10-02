import React from 'react';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>MGNREGA Dashboard</h3>
            <p>Monitoring and analyzing MGNREGA implementation across India</p>
          </div>
          
          <div className="footer-section">
            <h3>Quick Links</h3>
            <ul>
              <li><a href="/">Home</a></li>
              <li><a href="/compare">State Comparison</a></li>
              <li><a href="/detect-location">Find My District</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h3>Resources</h3>
            <ul>
              <li><a href="https://nrega.nic.in/" target="_blank" rel="noopener noreferrer">Official MGNREGA Website</a></li>
              <li><a href="https://data.gov.in/" target="_blank" rel="noopener noreferrer">Data.gov.in</a></li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {currentYear} MGNREGA Dashboard. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;