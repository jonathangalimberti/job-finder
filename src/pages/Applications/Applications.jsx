import { useState } from "react";
import { Link } from "react-router-dom";
import { getJobById } from "../../services/jobService";
import useApplications from "../../context/useApplications";
import { APPLICATION_STATUSES } from "../../constants/applicationConstants";
import "./Applications.css";

const STATUS_LABELS = {
  pending: "Pending",
  reviewed: "Reviewed",
  interview: "Interview",
  rejected: "Rejected",
};

function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function Applications() {
  const { applications, updateApplicationStatus } = useApplications();

  const [statusFeedback, setStatusFeedback] = useState(null);

  function handleStatusChange(applicationId, newStatus) {
    const wasUpdated = updateApplicationStatus(applicationId, newStatus);

    setStatusFeedback({
      applicationId,
      success: wasUpdated,
      message: wasUpdated
        ? "Application status updated."
        : "Unable to save the application status. Please try again.",
    });
  }

  const sortedApplications = [...applications].sort(
    (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt),
  );

  if (applications.length === 0) {
    return (
      <section className="applications">
        <header className="page-intro">
          <h1>My Applications</h1>
          <p>Track the progress of your job applications.</p>
        </header>

        <div className="applications__empty">
          <h2>No applications yet</h2>
          <p>
            When you apply for a position, your applications will appear here.
          </p>
          <Link to="/jobs">Explore job opportunities</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="applications">
      <header className="page-intro">
        <h1>My Applications</h1>
        <p>Track the progress of your job applications.</p>
      </header>

      <div className="applications__list">
        {sortedApplications.map((application) => {
          const job = getJobById(application.jobId);

          return (
            <article className="application-card" key={application.id}>
              <header className="application-card__header">
                <div>
                  <h2>{job?.title || "Job no longer available"}</h2>
                  <p className="application-card__company">
                    {job?.company || "Unknown company"}
                  </p>
                </div>

                <div className="application-card__status-control">
                  <label htmlFor={`application-status-${application.id}`}>
                    Status
                  </label>

                  <select
                    id={`application-status-${application.id}`}
                    className={`application-card__status application-card__status--${application.status}`}
                    value={application.status}
                    onChange={(event) =>
                      handleStatusChange(application.id, event.target.value)
                    }
                  >
                    {statusFeedback?.applicationId === application.id && (
                      <p
                        className={`application-card__status-feedback ${
                          statusFeedback.success
                            ? "application-card__status-feedback--success"
                            : "application-card__status-feedback--error"
                        }`}
                        role={statusFeedback.success ? "status" : "alert"}
                      >
                        {statusFeedback.message}
                      </p>
                    )}
                    {APPLICATION_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </div>
              </header>

              <div className="application-card__information">
                <p>
                  <strong>Applicant:</strong> {application.applicantName}
                </p>
                <p>
                  <strong>Email:</strong> {application.email}
                </p>
                <p>
                  <strong>Resume:</strong> {application.resumeName}
                </p>
                <p>
                  <strong>Submitted:</strong>{" "}
                  {formatDate(application.submittedAt)}
                </p>
              </div>

              <div className="application-card__letter">
                <h3>Cover letter</h3>
                <p>{application.coverLetter}</p>
              </div>

              {job && (
                <Link
                  className="application-card__link"
                  to={`/jobs/${application.jobId}`}
                >
                  View job details
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default Applications;
