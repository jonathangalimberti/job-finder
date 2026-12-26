import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import ApplicationsContext from "./ApplicationsContext";
import {
  APPLICATION_STATUSES,
  getApplications,
  saveApplications,
} from "../services/applicationService";

function ApplicationsProvider({ children }) {
  const [applications, setApplications] = useState(getApplications);
  const appliedJobIds = useRef(
    new Set(applications.map((application) => application.jobId)),
  )

  useEffect(() => {
    saveApplications(applications);
  }, [applications]);

  const submitApplication = useCallback((applicationData) => {
    if (
      !applicationData?.jobId ||
      appliedJobIds.current.has(applicationData.jobId)
    ) {
      return false
    }
  
    appliedJobIds.current.add(applicationData.jobId)
  
    const newApplication = {
      id: crypto.randomUUID(),
      ...applicationData,
      submittedAt: new Date().toISOString(),
      status: 'pending',
    }
  
    setApplications((currentApplications) => [
      ...currentApplications,
      newApplication,
    ])
  
    return true
  }, [])

  const updateApplicationStatus = useCallback((applicationId, newStatus) => {
    if (!APPLICATION_STATUSES.includes(newStatus)) return;

    setApplications((currentApplications) =>
      currentApplications.map((application) =>
        application.id === applicationId
          ? { ...application, status: newStatus }
          : application,
      ),
    );
  }, []);

  const value = useMemo(
    () => ({
      applications,
      submitApplication,
      updateApplicationStatus,
      hasApplied: (jobId) =>
        applications.some((application) => application.jobId === jobId),
    }),
    [applications, submitApplication, updateApplicationStatus],
  );

  return (
    <ApplicationsContext.Provider value={value}>
      {children}
    </ApplicationsContext.Provider>
  );
}

export default ApplicationsProvider;
