import { useState } from "react";
import "./ApplicationForm.css";
import useAuth from "../../context/useAuth";

function ApplicationForm({ jobId, onSubmitApplication }) {
  const { currentUser } = useAuth();

  const [formData, setFormData] = useState(() => ({
    applicantName: [
      currentUser?.profile?.firstName,
      currentUser?.profile?.lastName,
    ]
      .filter(Boolean)
      .join(" "),
    email: currentUser?.profile?.email ?? "",
    coverLetter: "",
  }));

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
    event.preventDefault();
    setError("");

    if (
      !formData.applicantName.trim() ||
      !formData.email.trim() ||
      !formData.coverLetter.trim()
    ) {
      setError("Please complete all fields correctly.");
      return;
    }

    if (!resume) {
      setError("Please attach your resume.");
      return;
    }

    const allowedExtensions = /\.(pdf|doc|docx)$/i;

    if (!allowedExtensions.test(resume.name)) {
      setError("Please attach a PDF, DOC, or DOCX file.");
      return;
    }

    const result = onSubmitApplication({
      jobId,
      ...formData,
      resumeName: resume.name,
    });

    if (!result.success) {
      switch (result.reason) {
        case "duplicate":
          setError("You have already applied for this position.");
          break;

        case "unauthenticated":
          setError("Please sign in to submit your application.");
          break;

        case "invalid":
          setError("Invalid application data. Please try again.");
          break;

        default:
          setError("Unable to save your application. Please try again.");
      }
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
          autoComplete="name"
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
          autoComplete="email"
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
        <p>
          Complete the form below to submit your application. Your resume file
          is not uploaded; only its filename is saved.
        </p>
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
