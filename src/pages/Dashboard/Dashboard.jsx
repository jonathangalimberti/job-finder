import { Link } from "react-router-dom";
import { getJobs, getJobById } from "../../services/jobService";
import useSavedJobs from "../../context/useSavedJobs";
import useApplications from "../../context/useApplications";
import "./Dashboard.css";

const STATUS_LABELS = {
  pending: "Pending",
  reviewed: "Reviewed",
  interview: "Interview",
  rejected: "Rejected",
};

function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function Dashboard() {
  const jobs = getJobs();
  const { savedJobIds } = useSavedJobs();
  const { applications } = useApplications();

  const recentApplications = [...applications]
    .sort(
      (first, second) =>
        new Date(second.submittedAt) - new Date(first.submittedAt),
    )
    .slice(0, 3);

  const latestJobs = [...jobs]
    .sort(
      (first, second) =>
        new Date(second.publishedAt) - new Date(first.publishedAt),
    )
    .slice(0, 3);

  return (
    <section className="dashboard">
      <header className="dashboard__header">
        <h1>Dashboard</h1>
        <p>Discover opportunities and manage your job search.</p>
      </header>

      <section className="dashboard__stats" aria-label="Job search summary">
        <article className="dashboard__stat-card">
          <span className="dashboard__stat-label">Available jobs</span>
          <strong className="dashboard__stat-value">{jobs.length}</strong>
          <Link to="/jobs">Explore opportunities</Link>
        </article>

        <article className="dashboard__stat-card">
          <span className="dashboard__stat-label">Saved jobs</span>
          <strong className="dashboard__stat-value">
            {savedJobIds.length}
          </strong>
          <Link to="/saved-jobs">View saved jobs</Link>
        </article>

        <article className="dashboard__stat-card">
          <span className="dashboard__stat-label">My applications</span>
          <strong className="dashboard__stat-value">
            {applications.length}
          </strong>
          <Link to="/applications">Track applications</Link>
        </article>
      </section>

      <div className="dashboard__sections">
        <section className="dashboard__panel">
          <div className="dashboard__panel-header">
            <h2>Recent applications</h2>
            <Link to="/applications">View all</Link>
          </div>

          {recentApplications.length === 0 ? (
            <div className="dashboard__empty">
              <p>You haven't applied to any jobs yet.</p>
              <Link to="/jobs">Find your next opportunity</Link>
            </div>
          ) : (
            <ul className="dashboard__list">
              {recentApplications.map((application) => {
                const job = getJobById(application.jobId);

                return (
                  <li className="dashboard__list-item" key={application.id}>
                    <div className="dashboard__item-info">
                      <h3>
                        {job ? (
                          <Link to={`/jobs/${job.id}`}>{job.title}</Link>
                        ) : (
                          "Job no longer available"
                        )}
                      </h3>
                      <p>{job?.company || "Unknown company"}</p>
                      <span>
                        Applied on {formatDate(application.submittedAt)}
                      </span>
                    </div>

                    <span
                      className={`dashboard__status dashboard__status--${application.status}`}
                    >
                      {STATUS_LABELS[application.status] || application.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="dashboard__panel">
          <div className="dashboard__panel-header">
            <h2>Latest opportunities</h2>
            <Link to="/jobs">View all</Link>
          </div>

          <ul className="dashboard__list">
            {latestJobs.map((job) => (
              <li className="dashboard__list-item" key={job.id}>
                <div className="dashboard__item-info">
                  <h3>
                    <Link to={`/jobs/${job.id}`}>{job.title}</Link>
                  </h3>
                  <p>{job.company}</p>
                  <span>
                    {job.location} · {job.modality}
                  </span>
                </div>

                <Link
                  className="dashboard__job-link"
                  to={`/jobs/${job.id}`}
                  aria-label={`View ${job.title} at ${job.company}`}
                >
                  View job
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}

export default Dashboard;
