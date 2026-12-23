import Sidebar from '../Sidebar/Sidebar'
import './MainLayout.css'

function MainLayout({ children }) {
  return (
    <div className="main-layout">
      <Sidebar />

      <main className="main-layout__content">
        {children}
      </main>
    </div>
  )
}

export default MainLayout