import { useCallback, useMemo } from "react";
import ApplicationsContext from "./ApplicationsContext";
import useAuth from "./useAuth";
import { APPLICATION_STATUSES } from "../constants/applicationConstants";
const EMPTY_APPLICATIONS = [];

function ApplicationsProvider({ children }) {
  const { currentUser, updateUserData } = useAuth();

  const applications = currentUser?.applications ?? EMPTY_APPLICATIONS;

  const submitApplication = useCallback(
    (applicationData) => {
      if (!currentUser) {
        return { success: false, reason: "unauthenticated" };
      }

      if (!applicationData?.jobId) {
        return { success: false, reason: "invalid" };
      }

      if (
        applications.some(
          (application) => application.jobId === applicationData.jobId,
        )
      ) {
        return { success: false, reason: "duplicate" };
      }

      const newApplication = {
        id: crypto.randomUUID(),
        ...applicationData,
        submittedAt: new Date().toISOString(),
        status: "pending",
      };

      const result = updateUserData({
        applications: [...applications, newApplication],
      });

      return result.success
        ? { success: true }
        : { success: false, reason: "storage" };
    },
    [currentUser, applications, updateUserData],
  );

  const updateApplicationStatus = useCallback(
    (applicationId, newStatus) => {
      if (!APPLICATION_STATUSES.includes(newStatus)) return;

      const updatedApplications = applications.map((application) =>
        application.id === applicationId
          ? { ...application, status: newStatus }
          : application,
      );

      const result = updateUserData({
        applications: updatedApplications,
      });

      return result.success;
    },
    [applications, updateUserData],
  );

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
