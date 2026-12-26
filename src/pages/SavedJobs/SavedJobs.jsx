import JobCard from '../../components/jobs/JobCard/JobCard'
import  useSavedJobs  from '../../context/useSavedJobs'
import { getJobs } from '../../services/jobService'
import './SavedJobs.css'

function SavedJobs() {
  const { savedJobIds } = useSavedJobs()

  const savedJobs = getJobs().filter((job) =>
    savedJobIds.includes(job.id),
  )

  return (
    <section className="saved-jobs">
      <div className="page-intro">
        <h1>Saved jobs</h1>
        <p>Keep track of the opportunities that interest you.</p>
      </div>

      {savedJobs.length > 0 ? (
        <>
          <p className="saved-jobs__count">
            {savedJobs.length} saved {savedJobs.length === 1 ? 'job' : 'jobs'}
          </p>

          <div className="saved-jobs__list">
            {savedJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </>
      ) : (
        <div className="saved-jobs__empty">
          <h2>No saved jobs yet</h2>
          <p>
            Save interesting opportunities and they will appear here.
          </p>
        </div>
      )}
    </section>
  )
}

export default SavedJobs