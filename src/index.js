import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';
import App from './App';

class ErrorBoundary extends React.Component {
  state = { hasError: false };
  
  static getDerivedStateFromError() { return { hasError: true }; }

  render() {
    return this.state.hasError ? (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Something went wrong</h2>
        <button onClick={() => window.location.reload()}>
          Refresh Page
        </button>
      </div>
    ) : this.props.children;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);