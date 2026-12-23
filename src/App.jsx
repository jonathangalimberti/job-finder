import Header from './components/layout/Header/Header'
import MainLayout from './components/layout/MainLayout/MainLayout'
import './App.css'

function App() {
  return (
    <>
      <Header />

      <MainLayout>
        <section className="dashboard-intro">
          <h1>Find your next opportunity</h1>
          <p>Discover jobs that match your skills and goals.</p>
        </section>
      </MainLayout>
    </>
  )
}

export default App