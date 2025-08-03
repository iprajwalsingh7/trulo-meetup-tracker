import { createGlobalStyle } from 'styled-components';

const GlobalStyles = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
      'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
      sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    background-color: #f5f7fa;
    color: #333;
    line-height: 1.6;
  }

  code {
    font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
      monospace;
  }

  .App {
    min-height: 100vh;
  }

  /* Custom scrollbar */
  ::-webkit-scrollbar {
    width: 8px;
  }

  ::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  ::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: #a8a8a8;
  }

  /* Leaflet map custom styles */
  .leaflet-container {
    font-family: inherit;
  }

  .custom-marker {
    background: transparent;
    border: none;
  }

  /* Toast container custom styles */
  .Toastify__toast-container {
    font-family: inherit;
  }

  .Toastify__toast {
    border-radius: 8px;
  }

  .Toastify__toast--success {
    background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  }

  .Toastify__toast--error {
    background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%);
  }

  .Toastify__toast--info {
    background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
  }

  .Toastify__toast--warning {
    background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
  }

  /* Responsive design helpers */
  @media (max-width: 768px) {
    body {
      font-size: 14px;
    }
  }

  /* Focus styles for accessibility */
  button:focus,
  input:focus,
  textarea:focus,
  select:focus {
    outline: 2px solid #667eea;
    outline-offset: 2px;
  }

  /* Loading animation */
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  .loading-spinner {
    border: 4px solid #f3f3f3;
    border-top: 4px solid #667eea;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
    margin: 20px auto;
  }
`;

export default GlobalStyles;