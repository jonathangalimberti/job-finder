import './Header.css'

function Header() {
  return (
    <header className="header">
      <a href="/" className="header__brand">
        JobFinder
      </a>

      <div className="header__profile">
        <span>My profile</span>
      </div>
    </header>
  )
}

export default Header