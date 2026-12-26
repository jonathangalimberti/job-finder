import { useState } from "react";
import "./ApplicationForm.css";

function ApplicationForm({ jobId, onSubmitApplication }) {
  const [formData, setFormData] = useState({
    applicantName: "",
    email: "",
    coverLetter: "",
  });
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  
function handleSubmit(event) {
  event.preventDefault()
  setError('')

  if (!resume) {
    setError('Please attach your resume.')
    return
  }

  const allowedExtensions = /\.(pdf|doc|docx)$/i

  if (!allowedExtensions.test(resume.name)) {
    setError('Please attach a PDF, DOC, or DOCX file.')
    return
  }

  const wasSubmitted = onSubmitApplication({
    jobId,
    ...formData,
    resumeName: resume.name,
  })

  if (!wasSubmitted) {
    setError('You have already applied for this position.')
  }
}


  return (
    <form className="application-form" onSubmit={handleSubmit}>
      <div className="application-form__header">
        <h2>Apply for this position</h2>
        <p>Complete the form below to submit your application.</p>
      </div>

      <div className="application-form__field">
        <label htmlFor="applicantName">Full name</label>
        <input
          id="applicantName"
          name="applicantName"
          type="text"
          value={formData.applicantName}
          onChange={handleChange}
          required
        />
      </div>

      <div className="application-form__field">
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          required
        />
      </div>

      <div className="application-form__field">
        <label htmlFor="coverLetter">Cover letter</label>
        <textarea
          id="coverLetter"
          name="coverLetter"
          rows="5"
          value={formData.coverLetter}
          onChange={handleChange}
          required
        />
      </div>

      <div className="application-form__field">
        <label htmlFor="resume">Resume (PDF, DOC or DOCX)</label>
        <input
          id="resume"
          name="resume"
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={(event) => setResume(event.target.files[0] || null)}
          required
        />
      </div>

      {error && (
        <p className="application-form__error" role="alert">
          {error}
        </p>
      )}

      <button className="application-form__submit" type="submit">
        Submit application
      </button>
    </form>
  );
}

export default ApplicationForm;
