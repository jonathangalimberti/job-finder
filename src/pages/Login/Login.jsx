import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../context/useAuth";
import "../Auth/Auth.css";

function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const result = signIn(email);

    if (!result.success) {
      setError(result.message);
      return;
    }

    navigate("/", { replace: true });
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/" className="auth-card__brand">
          JobFinder
        </Link>

        <div className="auth-card__intro">
          <h1>Welcome back</h1>
          <p>Sign in to continue managing your job search.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-form__field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              required
            />
          </div>

          {error && (
            <p className="auth-form__error" role="alert">
              {error}
            </p>
          )}

          <button className="auth-form__submit" type="submit">
            Sign in
          </button>
        </form>

        <p className="auth-card__footer">
          Don't have an account? <Link to="/register">Create one</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
