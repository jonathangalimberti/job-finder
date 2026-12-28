import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import SavedJobsProvider from "./context/SavedJobsProvider";
import ApplicationsProvider from "./context/ApplicationsProvider";
import AuthProvider from "./context/AuthProvider";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter basename="/job-finder">
      <AuthProvider>
        <SavedJobsProvider>
          <ApplicationsProvider>
            <App />
          </ApplicationsProvider>
        </SavedJobsProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
