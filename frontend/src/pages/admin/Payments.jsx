
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './Payments.css';

function normalize(value) {
    return String(value || '').toLowerCase();
}

function statusLabel(status) {
    switch (normalize(status)) {
        case 'pending':
            return 'Đang chờ';
        case 'paid':
            return 'Đã thanh toán';
        case 'failed':
            return 'Thất bại';
        case 'refunded':
            return 'Đã hoàn tiền';
        case 'cancelled':
            return 'Đã hủy';
        case 'expired':
            return 'Đã hết hạn';
        case 'refund_pending':
            return 'Đang chờ hoàn tiền';
        default:
            return status || 'Không xác định';
    }
}

function formatMoney(amount, currency = 'VND') {
    const value = Number(amount || 0);

    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: currency || 'VND',
        maximumFractionDigits: 0
    }).format(value);
}

function formatDate(value) {
    if (!value) return '--';

    const [date] = String(value).split('T');
    const parts = date.split('-');

    return parts.length === 3
        ? `${parts[2]}/${parts[1]}/${parts[0]}`
        : value;
}

function formatDateTime(value) {
    if (!value) return '--';

    const [date, time] = String(value).split('T');

    if (!date) return value;

    const parts = date.split('-');
    const formattedDate = parts.length === 3
        ? `${parts[2]}/${parts[1]}/${parts[0]}`
        : date;

    return time
        ? `${formattedDate} ${time.slice(0, 5)}`
        : formattedDate;
}

export default function Payments() {
    const [payments, setPayments] = useState([]);

    const [keyword, setKeyword] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedPayment, setSelectedPayment] = useState(null);
    const [notice, setNotice] = useState('');
    const [refundingId, setRefundingId] = useState(null);

    async function loadPayments() {
        setLoading(true);
        setError('');

        try {
            const result = await apiRequest('/api/admin/payments');

            const list = Array.isArray(result)
                ? result
                : Array.isArray(result?.content)
                    ? result.content
                    : [];

            setPayments(list);
        } catch (err) {
            setError(err.message || 'Không thể tải danh sách thanh toán.');
        } finally {
            setLoading(false);
        }
    }

    async function handleRefund(payment) {

        const status = normalize(payment.status);

        if (status !== 'refund_pending') {
            return;
        }

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn chuyển giao dịch ${payment.orderCode} sang trạng thái "Đã hoàn tiền"?\n\nLưu ý: Thao tác này chỉ cập nhật trạng thái trên hệ thống, không thực hiện chuyển tiền qua VNPAY.`
        );

        if (!confirmed) return;

        setRefundingId(payment.id);
        setError('');
        setNotice('');

        try {

            const result = await apiRequest(
                `/api/admin/payments/${payment.id}/refund`,
                {
                    method: 'PATCH'
                }
            );

            const newStatus = result?.status || 'refunded';

            // Cập nhật danh sách thanh toán
            setPayments(current =>
                current.map(item =>
                    item.id === payment.id
                        ? { ...item, status: newStatus }
                        : item
                )
            );

            // Cập nhật cả cửa sổ chi tiết nếu đang mở
            setSelectedPayment(current =>
                current?.id === payment.id
                    ? { ...current, status: newStatus }
                    : current
            );

            setNotice(
                result?.message || 'Đã cập nhật trạng thái hoàn tiền.'
            );

        } catch (err) {

            setError(
                err.message || 'Không thể cập nhật trạng thái hoàn tiền.'
            );

        } finally {

            setRefundingId(null);
        }
    }

    function canRefund(status) {
        return normalize(status) === 'refund_pending';
    }

    useEffect(() => {
        loadPayments();
    }, []);

    const filteredPayments = useMemo(() => {
        const search = keyword.trim().toLowerCase();

        return payments.filter((item) => {
            const matchesKeyword =
                !search ||
                normalize(item.orderCode).includes(search) ||
                normalize(item.bookingCode).includes(search) ||
                normalize(item.patientName).includes(search) ||
                normalize(item.patientPhone).includes(search) ||
                normalize(item.transactionCode).includes(search);

            const matchesStatus =
                statusFilter === 'all' ||
                normalize(item.status) === statusFilter;

            return matchesKeyword && matchesStatus;
        });
    }, [payments, keyword, statusFilter]);

    const paidPayments = payments.filter(
        item => normalize(item.status) === 'paid'
    );

    const pendingPayments = payments.filter(
        item => normalize(item.status) === 'pending'
    );

    const totalRevenue = paidPayments.reduce(
        (total, item) => total + Number(item.amount || 0),
        0
    );

    return (
        <div className="payments-page">

            <div className="payments-heading">
                <div>
                    <h1>Quản lý thanh toán</h1>
                    <p>Theo dõi giao dịch và doanh thu phòng khám</p>
                </div>

            </div>

            {error && (
                <div className="payment-message error">
                    {error}
                </div>
            )}
            {notice && (
                <div className="payment-message success">
                    {notice}
                </div>
            )}

            <div className="payment-summary">
                <div>
                    <span>Tổng giao dịch</span>
                    <strong>{payments.length}</strong>
                </div>

                <div>
                    <span>Đã thanh toán</span>
                    <strong>{paidPayments.length}</strong>
                </div>

                <div>
                    <span>Đang chờ</span>
                    <strong>{pendingPayments.length}</strong>
                </div>

                <div>
                    <span>Doanh thu đã thanh toán</span>
                    <strong>{formatMoney(totalRevenue)}</strong>
                </div>
            </div>

            <div className="payment-toolbar">

                <input
                    type="text"
                    placeholder="Tìm mã đơn hàng, mã lịch, bệnh nhân, mã giao dịch..."
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                />

                <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="pending">Đang chờ</option>
                    <option value="paid">Đã thanh toán</option>
                    <option value="failed">Thất bại</option>
                    <option value="refunded">Đã hoàn tiền</option>
                    <option value="cancelled">Đã hủy</option>
                    <option value="refund_pending">Đang chờ hoàn tiền</option>
                    <option value="expired">Đã hết hạn</option>
                </select>

            </div>

            <div className="payment-table-wrapper">
                <table className="payment-table">
                    <thead>
                        <tr>
                            <th>Mã đơn hàng</th>
                            <th>Mã lịch khám</th>
                            <th>Bệnh nhân</th>
                            <th>Số tiền</th>
                            <th>Phương thức</th>
                            <th>Ngày thanh toán</th>
                            <th>Trạng thái</th>
                            <th>Chi tiết</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="9" className="payment-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : filteredPayments.length === 0 ? (
                            <tr>
                                <td colSpan="9" className="payment-empty">
                                    Không tìm thấy giao dịch.
                                </td>
                            </tr>
                        ) : (
                            filteredPayments.map((item) => (
                                <tr key={item.id}>
                                    <td className="payment-code">
                                        {item.orderCode || `#${item.id}`}
                                    </td>

                                    <td>{item.bookingCode || '--'}</td>

                                    <td>
                                        <strong>{item.patientName || '--'}</strong>
                                        <small>{item.patientPhone || '--'}</small>
                                    </td>

                                    <td className="payment-amount">
                                        {formatMoney(item.amount, item.currency)}
                                    </td>

                                    <td>{item.paymentMethod || '--'}</td>

                                    <td>
                                        {formatDateTime(item.paidAt || item.createdAt)}
                                    </td>

                                    <td>
                                        <span className={`payment-status ${normalize(item.status)}`}>
                                            {statusLabel(item.status)}
                                        </span>
                                    </td>


                                    <td>
                                        <div className="payment-actions">

                                            <button
                                                className="payment-detail-button"
                                                onClick={() => setSelectedPayment(item)}
                                            >
                                                Xem
                                            </button>

                                            {canRefund(item.status) && (
                                                <button
                                                    className="payment-refund-button"
                                                    disabled={refundingId === item.id}
                                                    onClick={() => handleRefund(item)}
                                                >
                                                    {refundingId === item.id
                                                        ? 'Đang cập nhật...'
                                                        : 'Hoàn tiền'}
                                                </button>
                                            )}

                                        </div>
                                    </td>

                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <p className="payment-result-count">
                Hiển thị {filteredPayments.length} / {payments.length} giao dịch
            </p>

            {selectedPayment && (
                <div
                    className="payment-modal-overlay"
                    onClick={() => setSelectedPayment(null)}
                >
                    <div
                        className="payment-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="payment-modal-header">
                            <div>
                                <h2>Chi tiết thanh toán</h2>
                                <p>
                                    {selectedPayment.orderCode || `Mã giao dịch: ${selectedPayment.id}`}
                                </p>
                            </div>

                            <button
                                className="payment-modal-close"
                                onClick={() => setSelectedPayment(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="payment-detail-grid">
                            <div>
                                <span>Mã đơn hàng</span>
                                <strong>{selectedPayment.orderCode || '--'}</strong>
                            </div>

                            <div>
                                <span>Mã lịch khám</span>
                                <strong>{selectedPayment.bookingCode || '--'}</strong>
                            </div>

                            <div>
                                <span>Bệnh nhân</span>
                                <strong>{selectedPayment.patientName || '--'}</strong>
                            </div>

                            <div>
                                <span>Số điện thoại</span>
                                <strong>{selectedPayment.patientPhone || '--'}</strong>
                            </div>

                            <div>
                                <span>Bác sĩ</span>
                                <strong>{selectedPayment.doctorName || '--'}</strong>
                            </div>

                            <div>
                                <span>Ngày khám</span>
                                <strong>{formatDate(selectedPayment.appointmentDate)}</strong>
                            </div>

                            <div>
                                <span>Thời gian khám</span>
                                <strong>
                                    {selectedPayment.appointmentTime
                                        ? String(selectedPayment.appointmentTime).slice(0, 5)
                                        : '--'}
                                </strong>
                            </div>

                            <div>
                                <span>Số tiền</span>
                                <strong>
                                    {formatMoney(
                                        selectedPayment.amount,
                                        selectedPayment.currency
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Phương thức</span>
                                <strong>{selectedPayment.paymentMethod || '--'}</strong>
                            </div>

                            <div>
                                <span>Mã giao dịch</span>
                                <strong>{selectedPayment.transactionCode || '--'}</strong>
                            </div>

                            <div>
                                <span>Thời điểm tạo</span>
                                <strong>{formatDateTime(selectedPayment.createdAt)}</strong>
                            </div>

                            <div>
                                <span>Thời điểm thanh toán</span>
                                <strong>{formatDateTime(selectedPayment.paidAt)}</strong>
                            </div>

                            <div className="payment-detail-status">
                                <span>Trạng thái</span>
                                <strong>{statusLabel(selectedPayment.status)}</strong>
                            </div>
                        </div>

                        <div className="payment-modal-actions">

                            {canRefund(selectedPayment.status) && (
                                <button
                                    className="payment-refund-button"
                                    disabled={refundingId === selectedPayment.id}
                                    onClick={() => handleRefund(selectedPayment)}
                                >
                                    {refundingId === selectedPayment.id
                                        ? 'Đang cập nhật...'
                                        : 'Hoàn tiền'}
                                </button>
                            )}

                            <button
                                className="payment-close-button"
                                onClick={() => setSelectedPayment(null)}
                            >
                                Đóng
                            </button>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
