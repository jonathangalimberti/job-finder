import { Link } from "react-router-dom";
import useSavedJobs from "../../../context/useSavedJobs";
import "./JobCard.css";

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

function JobCard({ job }) {
  const { savedJobIds, toggleSavedJob } = useSavedJobs();
  const isSaved = savedJobIds.includes(job.id);
  return (
    <article className="job-card">
      <div className="job-card__header">
        <div>
          <h2>
            <Link to={`/jobs/${job.id}`}>{job.title}</Link>
          </h2>
          <p className="job-card__company">{job.company}</p>
        </div>

        <span
          className={`job-card__source job-card__source--${job.source.type}`}
        >
          {job.source.label}
        </span>
      </div>

      <div className="job-card__details">
        <span>{job.location}</span>
        <span>{job.workMode}</span>
        <span>{job.employmentType}</span>
        <span>{job.experienceLevel}</span>
      </div>

      <p className="job-card__salary">{formatSalary(job.salary)}</p>

      <p className="job-card__description">{job.description}</p>

      <div className="job-card__actions">
        {job.source.url && (
          <a
            className="job-card__link"
            href={job.source.url}
            target="_blank"
            rel="noreferrer"
          >
            View original listing ↗
          </a>
        )}

        <button
          className={`job-card__save ${isSaved ? "job-card__save--active" : ""}`}
          type="button"
          aria-pressed={isSaved}
          onClick={() => toggleSavedJob(job.id)}
        >
          {isSaved ? "Remove from saved" : "Save job"}
        </button>
      </div>
    </article>
  );
}

export default JobCard;
