import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, ROLE_HOME, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import AmbientBackground from './components/AmbientBackground';
import MediBot from './components/MediBot';
import { ToastProvider } from './components/UI';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import PatientDashboard from './pages/patient/PatientDashboard';
import FindDoctors from './pages/patient/FindDoctors';
import DoctorProfile from './pages/patient/DoctorProfile';
import BookAppointment from './pages/patient/BookAppointment';
import MyAppointments from './pages/patient/MyAppointments';
import MyPrescriptions from './pages/patient/MyPrescriptions';
import Pharmacy from './pages/patient/Pharmacy';
import LabTests from './pages/patient/LabTests';
import Profile from './pages/patient/Profile';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorQueue from './pages/doctor/DoctorQueue';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorPrescriptions from './pages/doctor/DoctorPrescriptions';
import DoctorLabs from './pages/doctor/DoctorLabs';
import PharmacistDashboard from './pages/pharmacist/PharmacistDashboard';
import PharmacistMedicines from './pages/pharmacist/PharmacistMedicines';
import PharmacistOrders from './pages/pharmacist/PharmacistOrders';
import PharmacistLabs from './pages/pharmacist/PharmacistLabs';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminDoctors from './pages/admin/AdminDoctors';
import AdminPatients from './pages/admin/AdminPatients';
import AdminRecords from './pages/admin/AdminRecords';
import AdminPrescriptions from './pages/admin/AdminPrescriptions';

function Protected({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role] || '/login'} replace />;
  return children;
}

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? (ROLE_HOME[user.role] || '/login') : '/login'} replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <AmbientBackground />
          <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/patient" element={<Protected roles={['PATIENT']}><Layout /></Protected>}>
              <Route path="dashboard" element={<PatientDashboard />} />
              <Route path="doctors" element={<FindDoctors />} />
              <Route path="doctors/:id" element={<DoctorProfile />} />
              <Route path="book/:doctorId" element={<BookAppointment />} />
              <Route path="appointments" element={<MyAppointments />} />
              <Route path="prescriptions" element={<MyPrescriptions />} />
              <Route path="pharmacy" element={<Pharmacy />} />
              <Route path="labs" element={<LabTests />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            <Route path="/doctor" element={<Protected roles={['DOCTOR']}><Layout /></Protected>}>
              <Route path="dashboard" element={<DoctorDashboard />} />
              <Route path="queue" element={<DoctorQueue />} />
              <Route path="appointments" element={<DoctorAppointments />} />
              <Route path="prescriptions" element={<DoctorPrescriptions />} />
              <Route path="labs" element={<DoctorLabs />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            <Route path="/pharmacist" element={<Protected roles={['PHARMACIST']}><Layout /></Protected>}>
              <Route path="dashboard" element={<PharmacistDashboard />} />
              <Route path="medicines" element={<PharmacistMedicines />} />
              <Route path="orders" element={<PharmacistOrders />} />
              <Route path="labs" element={<PharmacistLabs />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            <Route path="/admin" element={<Protected roles={['ADMIN']}><Layout /></Protected>}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="doctors" element={<AdminDoctors />} />
              <Route path="patients" element={<AdminPatients />} />
              <Route path="appointments" element={<AdminRecords />} />
              <Route path="prescriptions" element={<AdminPrescriptions />} />
              <Route path="medicines" element={<PharmacistMedicines />} />
              <Route path="labs" element={<PharmacistLabs />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
          <MediBot />
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  </ThemeProvider>
  );
}
