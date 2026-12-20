//entry point of your React application

import { StrictMode } from "react"; //A React development tool that helps detect potential problems in your components.
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";//enables navigation between pages without reloading the entire website
import "./index.css"; //Global styling for the application
import App from "./App.jsx"; //Main application component containing the application structure and routes
import AuthProvider from "./context/AuthProvider.jsx"; //Manages authentication state globally
import ThemeProvider from "./context/ThemeProvider.jsx"

import { GoogleOAuthProvider } from '@react-oauth/google'

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <ThemeProvider>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </GoogleOAuthProvider>
  </StrictMode>
);