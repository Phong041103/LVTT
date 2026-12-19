

import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import './PatientWebsiteLayout.css';


function getCurrentUser() {
    if (!localStorage.getItem('lvtt_token')) return null;

    try {
        return JSON.parse(localStorage.getItem('lvtt_user') || 'null');
    } catch {
        return null;
    }
}

export default function PatientWebsiteLayout() {
    const [user, setUser] = useState(getCurrentUser);
    const [keyword, setKeyword] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        setUser(getCurrentUser());
    }, [location.pathname]);

    function handleSearch(e) {
        e.preventDefault();

        const path = user?.role === 'PATIENT'
            ? '/patient'
            : '/';

        navigate(`${path}?q=${encodeURIComponent(keyword)}#doctors`);
        setMenuOpen(false);
    }

    function logout() {
        localStorage.removeItem('lvtt_token');
        localStorage.removeItem('lvtt_user');

        setUser(null);
        navigate('/', { replace: true });
    }

    const accountPath = {
        PATIENT: '/patient/profile',
        DOCTOR: '/doctor',
        ADMIN: '/admin'
    }[user?.role] || '/login';

    const accountName = {
        PATIENT: 'Bệnh nhân',
        DOCTOR: 'Bác sĩ',
        ADMIN: 'Quản trị viên'
    }[user?.role];

    return (
        <div className="patient-site">

            {/* TOPBAR */}
            <div className="patient-topbar">
                <div className="patient-container topbar-content">
                    <div className="topbar-left">
                        <span className="emergency">
                            <span className="material-symbols-outlined">
                                e911_emergency
                            </span>
                            Hỗ trợ đặt lịch khám
                        </span>

                        <span className="topbar-note">
                            <span className="material-symbols-outlined">
                                verified_user
                            </span>
                            Đồng hành cùng sức khỏe gia đình bạn
                        </span>
                    </div>

                    <div className="topbar-links">
                        <a href="#patient-services">
                            Tiện ích bệnh nhân
                        </a>
                        <a href="#quick-booking">
                            Đặt lịch nhanh
                        </a>
                    </div>
                </div>
            </div>

            {/* HEADER */}
            <header className="patient-header">
                <div className="patient-container header-content">

                    <Link to="/" className="patient-brand">
                        <span className="brand-icon">+</span>

                        <span className="brand-text">
                            <strong>DT01 CLINIC</strong>
                            <small>Chăm sóc vì bạn</small>
                        </span>
                    </Link>

                    {/* MENU MOBILE */}
                    <button
                        className="mobile-menu-button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        type="button"
                    >
                        <span className="material-symbols-outlined">
                            {menuOpen ? 'close' : 'menu'}
                        </span>
                    </button>

                    {/* NAVIGATION */}
                    <nav className={`patient-nav ${menuOpen ? 'open' : ''}`}>

                        <Link to="/" onClick={() => setMenuOpen(false)}>
                            Trang chủ
                        </Link>

                        <Link to="/specialties" onClick={() => setMenuOpen(false)}>
                            Chuyên khoa
                        </Link>

                        <Link to="/doctors" onClick={() => setMenuOpen(false)}>
                            Đội ngũ bác sĩ
                        </Link>

                        <Link
                            to={user?.role === 'PATIENT'
                                ? '/patient/appointments'
                                : '/login'}
                            onClick={() => setMenuOpen(false)}
                        >
                            Lịch hẹn của tôi
                        </Link>

                        <Link
                            to="/patient/profile"
                            onClick={() => setMenuOpen(false)}
                        >
                            Hồ sơ của tôi
                        </Link>
                    </nav>

                    {/* ACCOUNT */}
                    <div className="patient-account">
                        {user ? (
                            <>
                                <span className="material-symbols-outlined notification">
                                </span>

                                <Link to={accountPath} className="account-info">
                                    <span className="account-avatar">
                                        {user.email?.charAt(0).toUpperCase() || 'A'}
                                    </span>

                                    <span className="account-text">
                                        <strong>{user.email}</strong>
                                        <small>{accountName}</small>
                                    </span>
                                </Link>

                                <button
                                    type="button"
                                    className="logout-button"
                                    onClick={logout}
                                >
                                    Đăng xuất
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="login-link">
                                    Đăng nhập
                                </Link>

                                <Link to="/register" className="register-link">
                                    Đăng ký
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* CONTENT */}
            <main className="patient-main">
                <Outlet />
            </main>

            {/* FOOTER */}
            <footer className="patient-footer">
                <div className="patient-container footer-grid">

                    <div>
                        <div className="footer-brand">
                            <span className="brand-icon">+</span>
                            <strong>DT01 CLINIC</strong>
                        </div>

                        <p>
                            Nền tảng hỗ trợ đặt lịch khám trực tuyến,
                            giúp bệnh nhân chủ động lựa chọn bác sĩ,
                            thời gian khám và theo dõi hồ sơ y tế.
                        </p>
                    </div>

                    <div>
                        <h3>Liên kết y tế</h3>
                        <a href="#quick-booking">Đặt lịch khám</a>
                        <a href="#specialties">Danh mục chuyên khoa</a>
                        <a href="#doctors">Đội ngũ bác sĩ</a>
                        <a href="#patient-services">Hồ sơ bệnh án</a>
                    </div>

                    <div>
                        <h3>Dành cho bệnh nhân</h3>
                        <a href="#guide">Hướng dẫn đi khám</a>
                        <a href="#patient-services">Đổi hoặc hủy lịch</a>
                        <a href="#patient-services">Tra cứu kết quả</a>
                        <Link to="/login">Đăng nhập</Link>
                    </div>

                    <div>
                        <h3>Thông tin liên hệ</h3>
                        <p>DT01 Clinic</p>
                        <p>Email: support@dt01clinic.vn</p>
                        <p>Hotline: cập nhật theo phòng khám</p>
                    </div>

                </div>

                <div className="footer-bottom">
                    © 2026 DT01 Clinic. All rights reserved.
                </div>
            </footer>

        </div>
    );
}
