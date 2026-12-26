const STORAGE_KEY = "job-finder-applications";

export const APPLICATION_STATUSES = [
  "pending",
  "reviewed",
  "interview",
  "rejected",
];

function isValidApplication(application) {
  if (!application || typeof application !== "object") return false;

  const requiredFields = [
    "id",
    "jobId",
    "applicantName",
    "email",
    "resumeName",
    "coverLetter",
    "submittedAt",
    "status",
  ];

  const hasRequiredFields = requiredFields.every(
    (field) =>
      typeof application[field] === "string" &&
      application[field].trim() !== "",
  );

  if (!hasRequiredFields) return false;

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(application.email);

  const isValidDate = !Number.isNaN(
    new Date(application.submittedAt).getTime(),
  );

  const isValidStatus = APPLICATION_STATUSES.includes(application.status);

  return isValidEmail && isValidDate && isValidStatus;
}

export function getApplications() {
  try {
    const storedApplications = localStorage.getItem(STORAGE_KEY);

    if (!storedApplications) return [];

    const parsedApplications = JSON.parse(storedApplications);

    if (!Array.isArray(parsedApplications)) return [];

    return parsedApplications.filter(isValidApplication);
  } catch {
    return [];
  }
}

export function saveApplications(applications) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  } catch {
    // Persistence may be unavailable in the browser.
  }
}
