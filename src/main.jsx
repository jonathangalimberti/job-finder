import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import SavedJobsProvider from "./context/SavedJobsProvider";
import ApplicationsProvider from "./context/ApplicationsProvider";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <SavedJobsProvider>
        <ApplicationsProvider>
          <App />
        </ApplicationsProvider>
      </SavedJobsProvider>
    </BrowserRouter>
  </StrictMode>,
);
