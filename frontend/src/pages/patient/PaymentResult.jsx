
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { apiRequest } from '../../api/apiClient';
import './PaymentResult.css';

export default function PaymentResult() {

    const [searchParams] = useSearchParams();

    const result = searchParams.get('result');
    const orderCode = searchParams.get('orderCode');

    const [paymentStatus, setPaymentStatus] = useState(
        result || 'unknown'
    );

    const [checkingStatus, setCheckingStatus] = useState(
        result === 'processing'
    );

    const [statusMessage, setStatusMessage] = useState(
        result === 'processing'
            ? 'Đang kiểm tra trạng thái giao dịch...'
            : ''
    );

    // ==========================================
    // TỰ ĐỘNG KIỂM TRA TRẠNG THÁI IPN
    // ==========================================

    useEffect(() => {

        if (result !== 'processing' || !orderCode) {
            setCheckingStatus(false);
            return;
        }

        let cancelled = false;
        let timerId = null;
        let attempts = 0;

        const maxAttempts = 60;

        async function checkPaymentStatus() {

            try {

                const data = await apiRequest(
                    `/api/vnpay/status?orderCode=${encodeURIComponent(orderCode)}`
                );

                if (cancelled) return;

                const status = String(
                    data?.status || ''
                ).toLowerCase();

                // Thanh toán thành công
                if (status === 'paid') {

                    setPaymentStatus('success');
                    setCheckingStatus(false);

                    setStatusMessage(
                    );

                    return;
                }

                // Thanh toán thất bại
                if (
                    ['failed', 'expired', 'cancelled'].includes(status)
                ) {

                    setPaymentStatus('failed');
                    setCheckingStatus(false);

                    setStatusMessage('');

                    return;
                }

                // Giao dịch cần đối soát
                if (
                    ['paid_late', 'review_required'].includes(status)
                ) {

                    setPaymentStatus('review');
                    setCheckingStatus(false);

                    setStatusMessage(
                        'Hệ thống đã nhận được thông tin thanh toán nhưng giao dịch cần được kiểm tra thêm.'
                    );

                    return;
                }

            } catch (error) {
                // Tạm thời chưa gọi được API.
                // Tiếp tục thử lại trong lần tiếp theo.
            }

            if (cancelled) return;

            attempts++;

            if (attempts >= maxAttempts) {

                setCheckingStatus(false);

                setStatusMessage(
                    'Hệ thống vẫn chưa nhận được xác nhận IPN từ VNPAY. Vui lòng kiểm tra lại lịch hẹn sau.'
                );

                return;
            }

            timerId = setTimeout(
                checkPaymentStatus,
                2000
            );
        }

        setCheckingStatus(true);

        checkPaymentStatus();

        return () => {
            cancelled = true;

            if (timerId) {
                clearTimeout(timerId);
            }
        };

    }, [result, orderCode]);

    // ==========================================
    // HIỂN THỊ KẾT QUẢ
    // ==========================================

    const isSuccess = paymentStatus === 'success';

    const isProcessing = [
        'processing',
        'pending'
    ].includes(paymentStatus);

    const isFailed = paymentStatus === 'failed';

    const isInvalid = paymentStatus === 'invalid';

    const isReview = paymentStatus === 'review';

    let icon = 'info';
    let title = 'Không tìm thấy kết quả giao dịch';

    let description =
        'Vui lòng mở danh sách lịch hẹn để kiểm tra trạng thái thanh toán.';

    if (isSuccess) {

        icon = 'check_circle';
        title = 'Thanh toán thành công!';

        description =
            'Giao dịch của bạn đã được xác nhận thành công. Lịch khám đã được cập nhật trên hệ thống DT01 Clinic.';

    } else if (isProcessing) {

        icon = 'hourglass_top';
        title = 'Đang xác nhận thanh toán';

        description =
            'VNPAY đã chuyển kết quả giao dịch về website. Hệ thống đang kiểm tra thông báo IPN.';

    } else if (isFailed) {

        icon = 'cancel';
        title = 'Thanh toán chưa hoàn tất';

        description =
            'Giao dịch chưa được xác nhận thành công. Bạn hãy kiểm tra lại lịch hẹn và trạng thái thanh toán.';

    } else if (isInvalid) {

        icon = 'error';
        title = 'Không xác thực được kết quả';

        description =
            'Chữ ký dữ liệu trả về không hợp lệ. Hệ thống không cập nhật giao dịch dựa trên kết quả này.';

    } else if (isReview) {

        icon = 'warning';
        title = 'Thanh toán cần được kiểm tra';

        description =
            'Hệ thống đã nhận được thông tin thanh toán. Giao dịch cần được đối soát trước khi xác nhận lịch hẹn.';

    }

    return (
        <div className="payment-result-page">

            <div className={`payment-result-card ${isSuccess ? 'success-card' : ''}`}>

                <div className={`payment-result-icon ${paymentStatus}`}>
                    <span className="material-symbols-outlined">
                        {icon}
                    </span>
                </div>

                <h1>{title}</h1>

                <p>{description}</p>

                {isSuccess && (
                    <div className="payment-success-notice">

                        <span className="material-symbols-outlined">
                            verified
                        </span>

                        <div>

                            <p>
                                Cảm ơn bạn đã sử dụng dịch vụ
                                DT01 Clinic. Chúc bạn luôn mạnh khỏe!
                            </p>
                        </div>

                    </div>
                )}

                {isProcessing && (
                    <div className="payment-result-hint">
                        {checkingStatus
                            ? 'Hệ thống đang tự động kiểm tra trạng thái thanh toán. Vui lòng không đóng trang.'
                            : statusMessage}
                    </div>
                )}

                {isReview && (
                    <div className="payment-result-hint">
                        {statusMessage}
                    </div>
                )}

                {isSuccess && statusMessage && (
                    <div className="payment-success-detail">
                        {statusMessage}
                    </div>
                )}

                {orderCode && (
                    <div className="payment-result-order">

                        <small>MÃ GIAO DỊCH</small>

                        <strong>{orderCode}</strong>

                    </div>
                )}

                <Link
                    to="/patient/appointments"
                    className="payment-result-primary"
                >
                    Xem lịch hẹn của tôi
                </Link>

                <Link
                    to="/"
                    className="payment-result-secondary"
                >
                    Quay về trang chủ
                </Link>

            </div>

        </div>
    );
}
