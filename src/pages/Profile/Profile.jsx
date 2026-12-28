import { useState } from "react";
import useAuth from "../../context/useAuth";
import "./Profile.css";

function Profile() {
  const { currentUser, updateProfile } = useAuth();

  const [formData, setFormData] = useState({
    firstName: currentUser?.profile?.firstName ?? "",
    lastName: currentUser?.profile?.lastName ?? "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    const firstName = formData.firstName.trim();
    const lastName = formData.lastName.trim();

    if (!firstName || !lastName) {
      setError("First name and last name are required.");
      return;
    }

    setIsSaving(true);

    try {
      const result = await updateProfile({ firstName, lastName });

      if (!result.success) {
        setError(result.message || "Unable to update your profile.");
        return;
      }

      setFormData({ firstName, lastName });
      setMessage("Profile updated successfully.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="profile-page">
      <div className="profile-page__intro">
        <h1>My Profile</h1>
        <p>Manage your personal information.</p>
      </div>

      <form className="profile-form" onSubmit={handleSubmit}>
        <div className="profile-form__field">
          <label htmlFor="firstName">First name</label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            value={formData.firstName}
            onChange={handleChange}
            autoComplete="given-name"
            required
          />
        </div>

        <div className="profile-form__field">
          <label htmlFor="lastName">Last name</label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            value={formData.lastName}
            onChange={handleChange}
            autoComplete="family-name"
            required
          />
        </div>

        <div className="profile-form__field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={currentUser?.profile?.email ?? ""}
            readOnly
          />
          <small>Email is your account identifier and cannot be changed.</small>
        </div>

        {error && (
          <p className="profile-form__error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="profile-form__success" role="status">
            {message}
          </p>
        )}

        <button type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </section>
  );
}

export default Profile;
