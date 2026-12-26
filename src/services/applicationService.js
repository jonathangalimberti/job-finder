const STORAGE_KEY = 'job-finder-applications'

export const APPLICATION_STATUSES = [
  'pending',
  'reviewed',
  'interview',
  'rejected',
]

export function getApplications() {
  try {
    const storedApplications = localStorage.getItem(STORAGE_KEY)

    if (!storedApplications) return []

    const parsedApplications = JSON.parse(storedApplications)

    return Array.isArray(parsedApplications) ? parsedApplications : []
  } catch {
    return []
  }
}

export function saveApplications(applications) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications))
  } catch {
    // Persistence may be unavailable in the browser.
  }
}