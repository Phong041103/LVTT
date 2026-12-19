
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './AdminLayout.css';

const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: '📊', end: true },
    { path: '/admin/patients', label: 'Quản lý bệnh nhân', icon: '👥' },
    { path: '/admin/doctors', label: 'Quản lý bác sĩ', icon: '🩺' },
    { path: '/admin/specialties', label: 'Quản lý chuyên khoa', icon: '🏥' },
    { path: '/admin/accounts', label: 'Quản lý tài khoản', icon: '🔐' },
    { path: '/admin/appointments', label: 'Quản lý lịch hẹn', icon: '📅' },
    { path: '/admin/schedules', label: 'Quản lý lịch làm việc', icon: '🗓️' },
    { path: '/admin/payments', label: 'Quản lý thanh toán', icon: '💳' },
    { path: '/admin/reviews', label: 'Xem đánh giá', icon: '⭐' },
    { path: '/admin/medical-records', label: 'Hồ sơ khám bệnh', icon: '📋' }
];

export default function AdminLayout() {

    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem('lvtt_user') || 'null'
    );

    function handleLogout() {
        localStorage.removeItem('lvtt_token');
        localStorage.removeItem('lvtt_user');
        navigate('/login', { replace: true });
    }

    return (
        <div className="admin-layout">

            <aside className="admin-sidebar">

                <div className="admin-brand">
                    <h2>CLINIC</h2>
                    <span>ADMINISTRATION</span>
                </div>

                <div className="admin-profile">
                    <div className="admin-avatar">A</div>
                    <div>
                        <h4>Quản trị viên</h4>
                        <p>{user?.email}</p>
                    </div>
                </div>

                <nav className="admin-menu">

                    <p className="menu-title">QUẢN LÝ HỆ THỐNG</p>

                    {menuItems.map(item => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={({ isActive }) =>
                                isActive ? 'admin-menu-item active' : 'admin-menu-item'
                            }
                        >
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                        </NavLink>
                    ))}

                </nav>

                <button
                    className="admin-logout"
                    onClick={handleLogout}
                >
                    🚪 Đăng xuất
                </button>

            </aside>

            <div className="admin-main">

                <header className="admin-topbar">
                    <div>
                        <h3>Hệ thống quản trị</h3>
                        <p>Quản lý hoạt động phòng khám </p>
                    </div>

                    <span className="admin-role">
                        ADMIN
                    </span>
                </header>

                <main className="admin-page">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}
