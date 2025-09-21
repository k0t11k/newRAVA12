import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900/90 py-6 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="text-gray-300">
          <p>&copy; 2025 RV.RA-ICP. All rights reserved.</p>
        </div>
        <div className="flex gap-4">
          <Link to="/about" className="footer-link">About Us</Link>
          <Link to="/payment-methods" className="footer-link">Payment Methods</Link>
          <a href="mailto:citointrues@gmail.com" className="footer-link">Contact</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;