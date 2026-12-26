import { useCallback, useEffect, useMemo, useState } from 'react'
import ApplicationsContext from './ApplicationsContext'
import {
  APPLICATION_STATUSES,
  getApplications,
  saveApplications,
} from '../services/applicationService'

function ApplicationsProvider({ children }) {
  const [applications, setApplications] = useState(getApplications)

  useEffect(() => {
    saveApplications(applications)
  }, [applications])

  const submitApplication = useCallback(
    (applicationData) => {
      const alreadyApplied = applications.some(
        (application) => application.jobId === applicationData.jobId,
      )
  
      if (alreadyApplied) return false
  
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
    },
    [applications],
  )
  
  const updateApplicationStatus = useCallback((applicationId, newStatus) => {
    if (!APPLICATION_STATUSES.includes(newStatus)) return
  
    setApplications((currentApplications) =>
      currentApplications.map((application) =>
        application.id === applicationId
          ? { ...application, status: newStatus }
          : application,
      ),
    )
  }, [])

  const value = useMemo(
    () => ({
      applications,
      submitApplication,
      updateApplicationStatus,
      hasApplied: (jobId) =>
        applications.some((application) => application.jobId === jobId),
    }),
    [applications, submitApplication, updateApplicationStatus],
  )

  return (
    <ApplicationsContext.Provider value={value}>
      {children}
    </ApplicationsContext.Provider>
  )
}

export default ApplicationsProvider