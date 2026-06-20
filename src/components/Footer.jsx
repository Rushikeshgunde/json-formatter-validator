// import React from 'react';

export const Footer = () => {
  const handleRedirect = () => {
    window.open('https://digitalheroesco.com', '_blank', 'noopener,noreferrer');
  };

  return (
    <footer className="app-footer">
      <div className="footer-credits">
        <div className="credit-item">
          {/* <span className="credit-label">Full Name:</span> */}
          <span className="credit-value">Rushikesh Gunde</span>
        </div>
        <div className="credit-item" style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '16px' }}>
          {/* <span className="credit-label">Email:</span> */}
          <a 
            href="mailto:rushikeshgunde.dev09@gmail.com" 
            className="credit-value"
            style={{ color: 'var(--text-primary)', textDecoration: 'none' }}
          >
            rushikeshgunde.dev09@gmail.com
          </a>
        </div>
      </div>
      <div>
        <button className="footer-btn" onClick={handleRedirect}>
          Built for Digital Heroes
        </button>
      </div>
    </footer>
  );
};
