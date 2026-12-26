import { Link } from "react-router-dom";
import "./NotFound.css";

function NotFound() {
  return (
    <section className="not-found">
      <span className="not-found__code">404</span>

      <h1>Page not found</h1>

      <p>The page you're looking for doesn't exist or may have been moved.</p>

      <div className="not-found__actions">
        <Link className="not-found__home" to="/">
          Back to dashboard
        </Link>

        <Link className="not-found__jobs" to="/jobs">
          Explore jobs
        </Link>
      </div>
    </section>
  );
}

export default NotFound;
