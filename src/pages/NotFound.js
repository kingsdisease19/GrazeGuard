import React from 'react';
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="not-found">npm 
      <h2>404 - Page Not Found</h2>
      <p>The page you're looking for doesn't exist.</p>
      <Link to="/overview" className="return-home">
        Return to Dashboard
      </Link>
    </div>
  );
}

export default NotFound;