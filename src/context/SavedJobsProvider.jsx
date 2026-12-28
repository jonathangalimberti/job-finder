import { useCallback, useMemo } from "react";
import SavedJobsContext from "./SavedJobsContext";
import useAuth from "./useAuth";

const EMPTY_SAVED_JOBS = [];

function SavedJobsProvider({ children }) {
  const { currentUser, updateUserData } = useAuth();

  const savedJobIds = currentUser?.savedJobs || EMPTY_SAVED_JOBS;

  const toggleSavedJob = useCallback(
    (jobId) => {
      const updatedIds = savedJobIds.includes(jobId)
        ? savedJobIds.filter((id) => id !== jobId)
        : [...savedJobIds, jobId];

      updateUserData({ savedJobs: updatedIds });
    },
    [savedJobIds, updateUserData],
  );

  const value = useMemo(
    () => ({
      savedJobIds,
      toggleSavedJob,
    }),
    [savedJobIds, toggleSavedJob],
  );

  return (
    <SavedJobsContext.Provider value={value}>
      {children}
    </SavedJobsContext.Provider>
  );
}

export default SavedJobsProvider;
