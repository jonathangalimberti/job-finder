import { useState } from "react";
import JobCard from "../../components/jobs/JobCard/JobCard";
import { getJobs } from "../../services/jobService";
import { sortJobs } from "../../utils/jobSorting";
import "./Jobs.css";

function Jobs() {
  const jobs = getJobs();

  const [searchTerm, setSearchTerm] = useState("");
  const [workMode, setWorkMode] = useState("all");
  const [experienceLevel, setExperienceLevel] = useState("all");
  const [onlyWithSalary, setOnlyWithSalary] = useState(false);
  const [sortOrder, setSortOrder] = useState("recent");

  const filteredJobs = jobs.filter((job) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      job.title.toLowerCase().includes(search) ||
      job.company.toLowerCase().includes(search) ||
      job.location.toLowerCase().includes(search);

    const matchesWorkMode = workMode === "all" || job.workMode === workMode;

    const matchesExperience =
      experienceLevel === "all" || job.experienceLevel === experienceLevel;

    const matchesSalary = !onlyWithSalary || job.salary !== null;

    return (
      matchesSearch && matchesWorkMode && matchesExperience && matchesSalary
    );
  });
  const displayedJobs = sortJobs(filteredJobs, sortOrder);

  function clearFilters() {
    setSearchTerm("");
    setWorkMode("all");
    setExperienceLevel("all");
    setOnlyWithSalary(false);
  }

  return (
    <section className="jobs-page">
      <div className="page-intro">
        <h1>Find jobs</h1>
        <p>Explore job opportunities that match your skills and goals.</p>
      </div>

      <div className="jobs-filters">
        <div className="jobs-filters__search">
          <label htmlFor="job-search">Search jobs</label>
          <input
            id="job-search"
            type="search"
            placeholder="Job title, company or location"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="jobs-filters__group">
          <label htmlFor="work-mode">Work mode</label>
          <select
            id="work-mode"
            value={workMode}
            onChange={(event) => setWorkMode(event.target.value)}
          >
            <option value="all">All modes</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">On-site</option>
          </select>
        </div>

        <div className="jobs-filters__group">
          <label htmlFor="job-sort">Sort by</label>
          <select
            id="job-sort"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
          >
            <option value="recent">Most recent</option>
            <option value="oldest">Oldest</option>
            <option value="title">Title: A–Z</option>
            <option value="salary">Highest salary</option>
          </select>
        </div>

        <div className="jobs-filters__group">
          <label htmlFor="experience-level">Experience</label>
          <select
            id="experience-level"
            value={experienceLevel}
            onChange={(event) => setExperienceLevel(event.target.value)}
          >
            <option value="all">All levels</option>
            <option value="trainee">Trainee</option>
            <option value="junior">Junior</option>
            <option value="semisenior">Semi-senior</option>
            <option value="senior">Senior</option>
          </select>
        </div>

        <label className="jobs-filters__checkbox">
          <input
            type="checkbox"
            checked={onlyWithSalary}
            onChange={(event) => setOnlyWithSalary(event.target.checked)}
          />
          Only jobs with salary
        </label>

        <button
          className="jobs-filters__clear"
          type="button"
          onClick={clearFilters}
        >
          Clear filters
        </button>
      </div>

      <div className="jobs-results">
        <p className="jobs-results__count">
          {displayedJobs.length} {displayedJobs.length === 1 ? "job" : "jobs"}{" "}
          found
        </p>

        {displayedJobs.length > 0 ? (
          <div className="jobs-list">
            {displayedJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="jobs-empty">
            <h2>No jobs found</h2>
            <p>Try changing your search or filters.</p>
            <button type="button" onClick={clearFilters}>
              Reset filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Jobs;
