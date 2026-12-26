import { useEffect, useMemo, useState } from "react";
import SavedJobsContext from "./SavedJobsContext";

const STORAGE_KEY = "job-finder-saved-jobs";

function getInitialSavedJobs() {
  try {
    const storedJobs = localStorage.getItem(STORAGE_KEY);

    if (!storedJobs) return [];

    const parsedJobs = JSON.parse(storedJobs);

    return Array.isArray(parsedJobs)
      ? parsedJobs.filter((id) => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function SavedJobsProvider({ children }) {
  const [savedJobIds, setSavedJobIds] = useState(getInitialSavedJobs);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedJobIds));
    } catch {
      // Persistence may be unavailable in the browser.
    }
  }, [savedJobIds]);

  function toggleSavedJob(jobId) {
    setSavedJobIds((currentIds) =>
      currentIds.includes(jobId)
        ? currentIds.filter((id) => id !== jobId)
        : [...currentIds, jobId],
    );
  }

  const value = useMemo(
    () => ({
      savedJobIds,
      toggleSavedJob,
    }),
    [savedJobIds],
  );

  return (
    <SavedJobsContext.Provider value={value}>
      {children}
    </SavedJobsContext.Provider>
  );
}

export default SavedJobsProvider;
