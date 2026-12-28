import { Routes, Route } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout/MainLayout";
import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import Jobs from "./pages/Jobs/Jobs";
import SavedJobs from "./pages/SavedJobs/SavedJobs";
import Applications from "./pages/Applications/Applications";
import JobDetails from "./pages/JobDetails/JobDetails";
import NotFound from "./pages/NotFound/NotFound";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import PublicRoute from "./components/auth/PublicRoute";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import Profile from "./pages/Profile/Profile";
import "./App.css";

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/saved-jobs" element={<SavedJobs />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/jobs/:jobId" element={<JobDetails />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Keep unknown URLs available to both authenticated and public users. */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
