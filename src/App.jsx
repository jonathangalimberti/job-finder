
import { Routes, Route } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout/MainLayout'
import Dashboard from './pages/Dashboard/Dashboard.jsx'
import Jobs from './pages/Jobs/Jobs'
import SavedJobs from './pages/SavedJobs/SavedJobs'
import Applications from './pages/Applications/Applications'
import './App.css'

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/saved-jobs" element={<SavedJobs />} />
        <Route path="/applications" element={<Applications />} />
      </Route>
    </Routes>
  )
}

export default App
