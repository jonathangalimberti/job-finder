import './Sidebar.css'

function Sidebar() {
  return (
    <aside className="sidebar">
      <nav className="sidebar__navigation">
        <a href="/" className="sidebar__link sidebar__link--active">
          Dashboard
        </a>

        <a href="/jobs" className="sidebar__link">
          Find jobs
        </a>

        <a href="/saved-jobs" className="sidebar__link">
          Saved jobs
        </a>

        <a href="/applications" className="sidebar__link">
          Applications
        </a>
      </nav>
    </aside>
  )
}

export default Sidebar