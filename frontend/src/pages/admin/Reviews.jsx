
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './Reviews.css';

function Stars({ rating }) {
    const value = Number(rating || 0);

    return (
        <span className="review-stars" aria-label={`${value} trên 5 sao`}>
            {'★'.repeat(Math.max(0, Math.min(5, value)))}
            {'☆'.repeat(Math.max(0, 5 - value))}
        </span>
    );
}

export default function Reviews() {
    const [reviews, setReviews] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [doctorFilter, setDoctorFilter] = useState('all');
    const [ratingFilter, setRatingFilter] = useState('all');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedReview, setSelectedReview] = useState(null);

    async function loadReviews() {
        setLoading(true);
        setError('');

        try {
            const result = await apiRequest('/api/admin/reviews');

            const list = Array.isArray(result)
                ? result
                : Array.isArray(result?.content)
                    ? result.content
                    : [];

            setReviews(list);
        } catch (err) {
            setError(err.message || 'Không thể tải danh sách đánh giá.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadReviews();
    }, []);


    // Ẩn hoặc hiện đánh giá
    async function handleToggleVisibility(review) {
        const nextVisible = !review.visible;

        try {
            await apiRequest(
                `/api/admin/reviews/${review.id}/visibility`,
                {
                    method: 'PATCH',
                    body: JSON.stringify({
                        visible: nextVisible
                    })
                }
            );

            setReviews(prev =>
                prev.map(item =>
                    item.id === review.id
                        ? { ...item, visible: nextVisible }
                        : item
                )
            );

            if (selectedReview?.id === review.id) {
                setSelectedReview(prev => ({
                    ...prev,
                    visible: nextVisible
                }));
            }
        } catch (err) {
            alert(err.message || 'Không thể thay đổi trạng thái đánh giá.');
        }
    }

    // Xóa đánh giá
    async function handleDeleteReview(review) {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa đánh giá #${review.id} của bệnh nhân ${review.patientName || ''}? Hành động này không thể hoàn tác.`
        );

        if (!confirmed) return;

        try {
            await apiRequest(
                `/api/admin/reviews/${review.id}`,
                {
                    method: 'DELETE'
                }
            );

            setReviews(prev =>
                prev.filter(item => item.id !== review.id)
            );

            if (selectedReview?.id === review.id) {
                setSelectedReview(null);
            }

            alert('Đã xóa đánh giá thành công.');
        } catch (err) {
            alert(err.message || 'Không thể xóa đánh giá.');
        }
    }


    // Danh sách bác sĩ lấy từ dữ liệu đánh giá
    const doctors = useMemo(() => {
        const uniqueDoctors = new Map();

        reviews.forEach((review) => {
            if (review.doctorId != null) {
                uniqueDoctors.set(
                    String(review.doctorId),
                    review.doctorName || `Bác sĩ #${review.doctorId}`
                );
            }
        });

        return Array.from(uniqueDoctors.entries()).map(
            ([id, name]) => ({ id, name })
        );
    }, [reviews]);

    // Tìm kiếm và lọc
    const filteredReviews = useMemo(() => {
        const search = keyword.trim().toLowerCase();

        return reviews.filter((review) => {
            const matchesKeyword =
                !search ||
                String(review.patientName || '').toLowerCase().includes(search) ||
                String(review.doctorName || '').toLowerCase().includes(search) ||
                String(review.content || '').toLowerCase().includes(search) ||
                String(review.patientPhone || '').toLowerCase().includes(search);

            const matchesDoctor =
                doctorFilter === 'all' ||
                String(review.doctorId) === doctorFilter;

            const matchesRating =
                ratingFilter === 'all' ||
                String(review.rating) === ratingFilter;

            return matchesKeyword && matchesDoctor && matchesRating;
        });
    }, [reviews, keyword, doctorFilter, ratingFilter]);

    const averageRating = reviews.length
        ? (
            reviews.reduce(
                (total, item) => total + Number(item.rating || 0),
                0
            ) / reviews.length
        ).toFixed(1)
        : '0.0';

    const fiveStarCount = reviews.filter(
        item => Number(item.rating) === 5
    ).length;

    const lowRatingCount = reviews.filter(
        item => Number(item.rating) <= 2
    ).length;

    return (
        <div className="reviews-page">

            <div className="reviews-heading">
                <div>
                    <h1>Đánh giá bác sĩ</h1>
                    <p>Theo dõi phản hồi và mức độ hài lòng của bệnh nhân</p>
                </div>
            </div>

            {error && (
                <div className="review-message error">
                    {error}
                </div>
            )}

            <div className="review-summary">
                <div className="review-summary-card">
                    <span>Tổng đánh giá</span>
                    <strong>{reviews.length}</strong>
                </div>

                <div className="review-summary-card">
                    <span>Điểm trung bình</span>
                    <strong>{averageRating} / 5</strong>
                    <Stars rating={Math.round(Number(averageRating))} />
                </div>

                <div className="review-summary-card">
                    <span>Đánh giá 5 sao</span>
                    <strong>{fiveStarCount}</strong>
                </div>

                <div className="review-summary-card">
                    <span>Đánh giá từ 1–2 sao</span>
                    <strong>{lowRatingCount}</strong>
                </div>
            </div>

            <div className="review-filters">

                <input
                    type="text"
                    placeholder="Tìm theo bệnh nhân, bác sĩ hoặc nội dung..."
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                />

                <select
                    value={doctorFilter}
                    onChange={(event) => setDoctorFilter(event.target.value)}
                >
                    <option value="all">Tất cả bác sĩ</option>

                    {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                            {doctor.name}
                        </option>
                    ))}
                </select>

                <select
                    value={ratingFilter}
                    onChange={(event) => setRatingFilter(event.target.value)}
                >
                    <option value="all">Tất cả số sao</option>
                    <option value="5">5 sao</option>
                    <option value="4">4 sao</option>
                    <option value="3">3 sao</option>
                    <option value="2">2 sao</option>
                    <option value="1">1 sao</option>
                </select>

            </div>

            <div className="review-table-wrapper">
                <table className="review-table">
                    <thead>
                        <tr>
                            <th>Mã</th>
                            <th>Bệnh nhân</th>
                            <th>Bác sĩ</th>
                            <th>Chuyên khoa</th>
                            <th>Đánh giá</th>
                            <th>Nội dung</th>
                            <th>Trạng thái</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="review-empty">
                                    Đang tải đánh giá...
                                </td>
                            </tr>
                        ) : filteredReviews.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="review-empty">
                                    Không tìm thấy đánh giá.
                                </td>
                            </tr>
                        ) : (
                            filteredReviews.map((item) => (
                                <tr key={item.id}>
                                    <td>#{item.id}</td>

                                    <td>
                                        <strong>{item.patientName || '--'}</strong>
                                        <small>{item.patientPhone || '--'}</small>
                                    </td>

                                    <td>{item.doctorName || '--'}</td>

                                    <td>{item.specialtyName || '--'}</td>

                                    <td>
                                        <Stars rating={item.rating} />
                                        <small>{item.rating || 0}/5</small>
                                    </td>

                                    <td className="review-content-cell">
                                        {item.content || 'Không có nội dung'}
                                    </td>

                                    <td>
                                        <span className={
                                            item.visible
                                                ? 'review-status visible'
                                                : 'review-status hidden'
                                        }>
                                            {item.visible ? 'Đang hiển thị' : 'Đã ẩn'}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="review-actions">
                                            <button
                                                className="review-detail-button"
                                                onClick={() => setSelectedReview(item)}
                                            >
                                                Xem
                                            </button>

                                            <button
                                                className={item.visible
                                                    ? 'review-hide-button'
                                                    : 'review-show-button'}
                                                onClick={() => handleToggleVisibility(item)}
                                            >
                                                {item.visible ? 'Ẩn' : 'Hiện'}
                                            </button>

                                            <button
                                                className="review-delete-button"
                                                onClick={() => handleDeleteReview(item)}
                                            >
                                                Xóa
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <p className="review-result-count">
                Hiển thị {filteredReviews.length} / {reviews.length} đánh giá
            </p>

            {selectedReview && (
                <div
                    className="review-modal-overlay"
                    onClick={() => setSelectedReview(null)}
                >
                    <div
                        className="review-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="review-modal-header">
                            <div>
                                <h2>Chi tiết đánh giá</h2>
                                <p>Mã đánh giá: #{selectedReview.id}</p>
                            </div>

                            <button
                                className="review-modal-close"
                                onClick={() => setSelectedReview(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="review-detail-item">
                            <span>Bệnh nhân</span>
                            <strong>{selectedReview.patientName || '--'}</strong>
                        </div>

                        <div className="review-detail-item">
                            <span>Số điện thoại</span>
                            <strong>{selectedReview.patientPhone || '--'}</strong>
                        </div>

                        <div className="review-detail-item">
                            <span>Bác sĩ</span>
                            <strong>{selectedReview.doctorName || '--'}</strong>
                        </div>

                        <div className="review-detail-item">
                            <span>Chuyên khoa</span>
                            <strong>{selectedReview.specialtyName || '--'}</strong>
                        </div>

                        <div className="review-detail-item">
                            <span>Mức đánh giá</span>
                            <div>
                                <Stars rating={selectedReview.rating} />
                                {' '}
                                <strong>{selectedReview.rating || 0}/5</strong>
                            </div>
                        </div>

                        <div className="review-detail-item review-detail-content">
                            <span>Nội dung nhận xét</span>
                            <p>
                                {selectedReview.content || 'Bệnh nhân không để lại nhận xét.'}
                            </p>
                        </div>

                        <div className="review-modal-actions">
                            <button onClick={() => setSelectedReview(null)}>
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
