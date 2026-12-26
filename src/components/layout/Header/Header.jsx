import { Link } from "react-router-dom";
import "./Header.css";

function Header() {
  return (
    <header className="header">
      <Link to="/" className="header__brand">
        JobFinder
      </Link>

      <div className="header__profile">
        <span>My profile</span>
      </div>
    </header>
  );
}

export default Header;
