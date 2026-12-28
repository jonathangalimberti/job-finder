import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../../context/useAuth";
import "./Header.css";

function Header() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    const success = signOut();

    if (success) {
      navigate("/login", { replace: true });
    }
  }

  return (
    <header className="header">
      <Link to="/" className="header__brand">
        JobFinder
      </Link>

      <div className="header__actions">
        <Link to="/profile" className="header__profile">
          My Profile
        </Link>

        <button type="button" className="header__logout" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </header>
  );
}

export default Header;