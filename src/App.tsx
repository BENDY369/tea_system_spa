import './App.css'
import { Route, Routes } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { HomeRouter } from './routes/HomeRouter'
import { RedirectorHome } from './components/redirector/RedirectorHome'
// import { PrivateAdminRoute } from './components/redirector/PrivateRoute'
import { AdminRouter } from './routes/AdminRouter'
import { DoctorRouter } from './routes/DoctorRouter'
import { PatientRouter } from './routes/PatientRouter'
import { RoleRoute } from './components/redirector/RoleRoute'

function App() {

  return (
    <>
      <Routes>
        <Route path="/home/*" element={ <HomeRouter /> } />
        <Route path="/admin/*" element={<RoleRoute role="admin" element={<AdminRouter/>} />} />
        <Route path="/doctor/*" element={<RoleRoute role="doctor" element={<DoctorRouter/>} />} />
        <Route path="/patient/*" element={<RoleRoute role="patient" element={<PatientRouter/>} />} />
        <Route path="*" element={ <RedirectorHome /> } />
      </Routes>
      <ToastContainer autoClose={1300} className="custom-toast-container" />
      {/* <LoadingModal />
      <ModalReport /> */}
    </>
  )
}

export default App
