import { Link, useParams } from "react-router-dom";
import { getJobById } from "../../services/jobService";
import ApplicationForm from "../../components/applications/ApplicationForm";
import useApplications from "../../context/useApplications";
import "./JobDetails.css";

function formatSalary(salary) {
  if (!salary) return "Salary not specified";

  const formatAmount = (amount) =>
    new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: salary.currency,
      maximumFractionDigits: 0,
    }).format(amount);

  return `${formatAmount(salary.min)} - ${formatAmount(salary.max)}`;
}

function JobDetails() {
  const { jobId } = useParams();
  const job = getJobById(jobId);
  const { hasApplied, submitApplication } = useApplications();
  const alreadyApplied = job ? hasApplied(jobId) : false;

  if (!job) {
    return (
      <section className="job-details__not-found">
        <h1>Job not found</h1>
        <p>
          The job you're looking for doesn't exist or is no longer available.
        </p>
        <Link to="/jobs">Back to jobs</Link>
      </section>
    );
  }

  return (
    <section className="job-details">
      <Link className="job-details__back" to="/jobs">
        ← Back to jobs
      </Link>

      <article className="job-details__card">
        <header className="job-details__header">
          <div>
            <h1>{job.title}</h1>
            <p className="job-details__company">{job.company}</p>
          </div>

          <span
            className={`job-card__source job-card__source--${job.source.type}`}
          >
            {job.source.label}
          </span>
        </header>

        <div className="job-details__information">
          <p>
            <strong>Location:</strong> {job.location}
          </p>
          <p>
            <strong>Work mode:</strong> {job.workMode}
          </p>
          <p>
            <strong>Employment:</strong> {job.employmentType}
          </p>
          <p>
            <strong>Experience:</strong> {job.experienceLevel}
          </p>
          <p>
            <strong>Salary:</strong> {formatSalary(job.salary)}
          </p>
          <p>
            <strong>Published:</strong> {job.publishedAt}
          </p>
        </div>

        <div className="job-details__section">
          <h2>About this position</h2>
          <p>{job.description}</p>
        </div>

        <div className="job-details__section">
          <h2>Requirements</h2>
          <ul>
            {job.requirements.map((requirement, index) => (
              <li key={index}>{requirement}</li>
            ))}
          </ul>
        </div>

        {job.source.url && (
          <a
            className="job-details__original"
            href={job.source.url}
            target="_blank"
            rel="noreferrer"
          >
            View original listing ↗
          </a>
        )}
      </article>
      <div className="job-details__application">
        {alreadyApplied ? (
          <div className="job-details__application-success" role="status">
            <h2>Application submitted</h2>
            <p>
              You have already applied for this position. You can track your
              application status in My Applications.
            </p>
            <Link to="/applications">View my applications</Link>
          </div>
        ) : (
          <ApplicationForm
            jobId={jobId}
            onSubmitApplication={submitApplication}
          />
        )}
      </div>
    </section>
  );
}

export default JobDetails;
