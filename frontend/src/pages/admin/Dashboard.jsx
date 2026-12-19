
import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './Dashboard.css';

// Lấy tháng hiện tại theo giờ máy
function getCurrentMonth() {
    const now = new Date();

    return `${now.getFullYear()}-${String(
        now.getMonth() + 1
    ).padStart(2, '0')}`;
}

// Hiển thị tháng bằng tiếng Việt
function formatMonth(value) {
    if (!value) return '';

    const [year, month] = value.split('-');

    return `Tháng ${Number(month)}/${year}`;
}

export default function Dashboard() {

    const [data, setData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState('');

    const [selectedMonth, setSelectedMonth] = useState(
        getCurrentMonth
    );

    // ==========================================
    // TẢI DỮ LIỆU DASHBOARD
    // ==========================================

    async function loadDashboard(monthValue = selectedMonth) {

        if (!monthValue) return;

        const [year, month] = monthValue.split('-');

        setLoading(true);
        setError('');

        try {

            const result = await apiRequest(
                `/api/admin/dashboard?month=${Number(month)}&year=${year}`
            );

            setData(result);

        } catch (err) {

            setError(
                err.message || 'Không tải được dữ liệu Dashboard.'
            );

        } finally {

            setLoading(false);

        }
    }

    // Tự động tải thống kê của tháng hiện tại
    useEffect(() => {
        loadDashboard(getCurrentMonth());
    }, []);

    // Khi thay đổi tháng thống kê
    function handleMonthChange(event) {

        const value = event.target.value;

        setSelectedMonth(value);

        if (value) {
            loadDashboard(value);
        }
    }

    // ==========================================
    // CÁC THẺ THỐNG KÊ
    // ==========================================

    const cards = [
        {
            title: 'Tổng bệnh nhân',
            value: data?.totalPatients,
            subtitle: 'Toàn hệ thống',
            icon: '👥',
            color: 'blue'
        },
        {
            title: 'Tổng bác sĩ',
            value: data?.totalDoctors,
            subtitle: 'Toàn hệ thống',
            icon: '🩺',
            color: 'green'
        },
        {
            title: 'Lịch khám trong tháng',
            value: data?.totalAppointments,
            subtitle: formatMonth(selectedMonth),
            icon: '📅',
            color: 'purple'
        },
        {
            title: 'Lịch chờ xử lý',
            value: data?.pendingAppointments,
            subtitle: formatMonth(selectedMonth),
            icon: '⏳',
            color: 'orange'
        },
        {
            title: 'Chuyên khoa',
            value: data?.totalSpecialties,
            subtitle: 'Toàn hệ thống',
            icon: '🏥',
            color: 'pink'
        },
        {
            title: 'Tổng tài khoản',
            value: data?.totalUsers,
            subtitle: 'Toàn hệ thống',
            icon: '🔐',
            color: 'blue'
        },
        {
            title: 'Thanh toán thành công',
            value: data?.paidPayments,
            subtitle: formatMonth(selectedMonth),
            icon: '💳',
            color: 'green'
        },
        {
            title: 'Doanh thu trong tháng',
            value: data
                ? Number(data.totalRevenue || 0)
                    .toLocaleString('vi-VN') + ' đ'
                : '--',
            subtitle: formatMonth(selectedMonth),
            icon: '💰',
            color: 'orange'
        }
    ];

    // ==========================================
    // GIAO DIỆN
    // ==========================================

    return (
        <div className="admin-dashboard">

            {/* TIÊU ĐỀ */}

            <div className="dashboard-heading">

                <div>
                    <h1>Dashboard</h1>

                    <p>
                        Tổng quan hoạt động phòng khám DT01
                    </p>
                </div>

                <div className="dashboard-controls">

                    <label className="dashboard-month-filter">

                        <span>Chọn tháng thống kê</span>

                        <input
                            type="month"
                            value={selectedMonth}
                            onChange={handleMonthChange}
                        />

                    </label>

                </div>

            </div>

            {/* LỖI */}

            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}

            {/* ĐANG TẢI */}

            {loading && !data && (
                <div className="dashboard-loading">
                    Đang tải dữ liệu Dashboard...
                </div>
            )}

            {/* DỮ LIỆU */}

            {data && !error && (
                <>

                    <div className="dashboard-welcome">

                        <div>

                            <h2>Xin chào, Quản trị viên!</h2>

                            <p>
                                Thống kê hoạt động phòng khám trong
                                {' '}
                                <strong>
                                    {formatMonth(selectedMonth)}
                                </strong>
                                .
                            </p>

                        </div>

                        <span>🏥</span>

                    </div>

                    {loading && (
                        <div className="dashboard-updating">
                            Đang cập nhật dữ liệu...
                        </div>
                    )}

                    {/* CÁC THẺ THỐNG KÊ */}

                    <div className="dashboard-grid">

                        {cards.map((card, index) => (

                            <div
                                className="dashboard-card"
                                key={index}
                            >

                                <div className="dashboard-card-top">

                                    <div>

                                        <p>{card.title}</p>

                                        <h2>
                                            {typeof card.value === 'number'
                                                ? card.value.toLocaleString('vi-VN')
                                                : card.value ?? '--'}
                                        </h2>

                                        <small className="dashboard-card-subtitle">
                                            {card.subtitle}
                                        </small>

                                    </div>

                                    <div className={`dashboard-icon ${card.color}`}>
                                        {card.icon}
                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                    {/* THÔNG TIN HỆ THỐNG */}

                    <div className="dashboard-note">

                        <h3>
                            Thông tin thống kê
                        </h3>

                        <p>
                            Tháng đang xem:
                            {' '}
                            <strong>{formatMonth(selectedMonth)}</strong>
                        </p>

                        <p>
                            Tổng bệnh nhân toàn hệ thống:
                            {' '}
                            {data.totalPatients}
                        </p>

                        <p>
                            Tổng tài khoản:
                            {' '}
                            {data.totalUsers}
                        </p>

                        <p>
                            Tổng lịch khám trong tháng:
                            {' '}
                            {data.totalAppointments}
                        </p>

                        <p>
                            Lịch khám đang chờ xử lý:
                            {' '}
                            {data.pendingAppointments}
                        </p>

                        <p>
                            Thanh toán thành công trong tháng:
                            {' '}
                            {data.paidPayments}
                        </p>

                        <p>
                            Doanh thu trong tháng:
                            {' '}
                            <strong>
                                {Number(data.totalRevenue || 0)
                                    .toLocaleString('vi-VN')} VNĐ
                            </strong>
                        </p>

                        <small>
                            Lịch khám được tính theo ngày khám.
                            Doanh thu được tính theo ngày thanh toán thành công.
                            Tổng bệnh nhân, bác sĩ, tài khoản và chuyên khoa
                            là số liệu toàn hệ thống.
                        </small>

                    </div>

                </>
            )}

        </div>
    );
}
