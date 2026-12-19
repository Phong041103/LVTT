
import {
    Navigate,
    Route,
    Routes
} from 'react-router-dom';

// AUTH
import AuthPage from './pages/auth/AuthPage';

// ADMIN LAYOUT
import AdminLayout from './layouts/AdminLayout';

// ADMIN PAGES
import AdminDashboard from './pages/admin/Dashboard';
import Patients from './pages/admin/Patients';
import Doctors from './pages/admin/Doctors';
import Specialties from './pages/admin/Specialties';
import Accounts from './pages/admin/Accounts';
import Appointments from './pages/admin/Appointments';
import Schedules from './pages/admin/Schedules';
import Payments from './pages/admin/Payments';
import Reviews from './pages/admin/Reviews';
import MedicalRecords from './pages/admin/MedicalRecords';

// DOCTOR LAYOUT
import {
    DoctorLayout,
    DoctorDashboard,
    DoctorModulePage
} from './layouts/DoctorLayout';

// DOCTOR PAGES
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorSchedule from './pages/doctor/DoctorSchedule';
import DoctorProfile from './pages/doctor/DoctorProfile';
import DoctorMedicalRecords from './pages/doctor/DoctorMedicalRecords';
import DoctorReviews from './pages/doctor/DoctorReviews';

// PATIENT LAYOUT
import PatientWebsiteLayout from './layouts/PatientWebsiteLayout';

// PATIENT PAGES
import PatientHome from './pages/patient/PatientHome';
import PatientSpecialties from './pages/patient/PatientSpecialties';
import PatientDoctors from './pages/patient/PatientDoctors';
import PatientDoctorDetail from './pages/patient/PatientDoctorDetail';
import PatientBooking from './pages/patient/PatientBooking';
import PatientAppointments from './pages/patient/PatientAppointments';
import PatientProfile from './pages/patient/PatientProfile';
import PaymentResult from './pages/patient/PaymentResult';



// ==========================================
// KIỂM TRA ĐĂNG NHẬP VÀ PHÂN QUYỀN
// ==========================================

function RequireRole({ expectedRole, children }) {

    const token = localStorage.getItem('lvtt_token');

    let user = null;

    try {
        user = JSON.parse(
            localStorage.getItem('lvtt_user') || 'null'
        );
    } catch {
        user = null;
    }

    // Chưa đăng nhập
    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    // Sai quyền
    if (user.role !== expectedRole) {

        const routes = {
            ADMIN: '/admin',
            DOCTOR: '/doctor',
            PATIENT: '/patient'
        };

        return (
            <Navigate
                to={routes[user.role] || '/login'}
                replace
            />
        );
    }

    return children;
}

// ==========================================
// APP
// ==========================================

export default function App() {

    return (
        <Routes>

            {/* ================================= */}
            {/* ĐĂNG NHẬP */}
            {/* ================================= */}

            <Route
                path="/login"
                element={
                    <AuthPage initialTab="login" />
                }
            />

            {/* ================================= */}
            {/* ĐĂNG KÝ */}
            {/* ================================= */}

            <Route
                path="/register"
                element={
                    <AuthPage initialTab="register" />
                }
            />

            {/* ================================= */}
            {/* ADMIN */}
            {/* ================================= */}

            <Route
                path="/admin"
                element={
                    <RequireRole expectedRole="ADMIN">
                        <AdminLayout />
                    </RequireRole>
                }
            >

                <Route
                    index
                    element={<AdminDashboard />}
                />

                <Route
                    path="patients"
                    element={<Patients />}
                />

                <Route
                    path="doctors"
                    element={<Doctors />}
                />

                <Route
                    path="specialties"
                    element={<Specialties />}
                />

                <Route
                    path="accounts"
                    element={<Accounts />}
                />

                <Route
                    path="appointments"
                    element={<Appointments />}
                />

                <Route
                    path="schedules"
                    element={<Schedules />}
                />

                <Route
                    path="payments"
                    element={<Payments />}
                />

                <Route
                    path="reviews"
                    element={<Reviews />}
                />

                <Route
                    path="medical-records"
                    element={<MedicalRecords />}
                />

            </Route>

            {/* ================================= */}
            {/* DOCTOR */}
            {/* ================================= */}

            <Route
                path="/doctor"
                element={
                    <RequireRole expectedRole="DOCTOR">
                        <DoctorLayout />
                    </RequireRole>
                }
            >

                {/* Trang tổng quan */}
                <Route
                    index
                    element={<DoctorDashboard />}
                />

                {/* Hồ sơ bác sĩ */}
                <Route
                    path="profile"
                    element={<DoctorProfile />}
                />

                {/* Quản lý lịch khám */}
                <Route
                    path="appointments"
                    element={<DoctorAppointments />}
                />

                {/* Lịch làm việc */}
                <Route
                    path="schedule"
                    element={<DoctorSchedule />}
                />

                {/* Hồ sơ khám bệnh */}
                <Route
                    path="medical-records"
                    element={<DoctorMedicalRecords />}
                />

                {/* Đánh giá */}
                <Route
                    path="reviews"
                    element={<DoctorReviews />}
                />

            </Route>

            {/* ================================= */}
            {/* WEBSITE PATIENT */}
            {/* ================================= */}

            <Route
                path="/"
                element={<PatientWebsiteLayout />}
            >
                <Route
                    index
                    element={<PatientHome />}
                />

                <Route
                    path="patient"
                    element={
                        <RequireRole expectedRole="PATIENT">
                            <PatientHome />
                        </RequireRole>
                    }
                />

                <Route
                    path="specialties"
                    element={<PatientSpecialties />}
                />

                <Route
                    path="doctors"
                    element={<PatientDoctors />}
                />

                <Route
                    path="doctors/:doctorId"
                    element={<PatientDoctorDetail />}
                />

                <Route
                    path="booking"
                    element={<PatientBooking />}
                />

                <Route
                    path="patient/appointments"
                    element={
                        <RequireRole expectedRole="PATIENT">
                            <PatientAppointments />
                        </RequireRole>
                    }
                />

                <Route
                    path="patient/profile"
                    element={
                        <RequireRole expectedRole="PATIENT">
                            <PatientProfile />
                        </RequireRole>
                    }
                />

                <Route
                    path="payment/result"
                    element={
                        <RequireRole expectedRole="PATIENT">
                            <PaymentResult />
                        </RequireRole>
                    }
                />
            </Route>

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>
    );
}
