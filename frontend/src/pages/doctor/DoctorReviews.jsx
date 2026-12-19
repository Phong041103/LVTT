
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './DoctorReviews.css';


function Stars({ rating }) {
    const value = Math.max(0, Math.min(5, Number(rating || 0)));

    return (
        <span className="doctor-review-stars">
            {Array.from({ length: 5 }, (_, index) => (
                <span
                    key={index}
                    style={{
                        color: index < value ? '#F5A623' : '#D1D5DB',
                        display: 'inline-block'
                    }}
                >
                    ★
                </span>
            ))}
        </span>
    );
}


function formatDate(value) {
    if (!value) return '--';

    return new Date(value).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

export default function DoctorReviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [ratingFilter, setRatingFilter] = useState('all');
    const [keyword, setKeyword] = useState('');

    async function loadReviews() {
        setLoading(true);
        setError('');

        try {
            const result = await apiRequest('/api/doctor/reviews');

            setReviews(Array.isArray(result) ? result : []);
        } catch (err) {
            setError(
                err.message || 'Không thể tải đánh giá của bệnh nhân.'
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadReviews();
    }, []);

    const filteredReviews = useMemo(() => {
        const search = keyword.trim().toLowerCase();

        return reviews.filter(review => {
            const matchesRating =
                ratingFilter === 'all' ||
                String(review.rating) === ratingFilter;

            const matchesKeyword =
                !search ||
                String(review.patientName || '')
                    .toLowerCase().includes(search) ||
                String(review.content || '')
                    .toLowerCase().includes(search) ||
                String(review.bookingCode || '')
                    .toLowerCase().includes(search);

            return matchesRating && matchesKeyword;
        });
    }, [reviews, keyword, ratingFilter]);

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
        <section className="doctor-reviews-page">

            <div className="doctor-reviews-heading">
                <div>
                    <h1>Đánh giá của bệnh nhân</h1>
                    <p>
                        Theo dõi nhận xét và mức độ hài lòng
                        của bệnh nhân sau khi khám
                    </p>
                </div>

            </div>

            {error && (
                <div className="doctor-review-error">
                    {error}
                </div>
            )}

            <div className="doctor-review-statistics">

                <div className="doctor-review-stat-card">
                    <span>Tổng đánh giá</span>
                    <strong>{reviews.length}</strong>
                    <small>Lượt đánh giá hiển thị</small>
                </div>

                <div className="doctor-review-stat-card">
                    <span>Điểm trung bình</span>
                    <strong>{averageRating}/5</strong>
                    <Stars rating={Math.round(Number(averageRating))} />
                </div>

                <div className="doctor-review-stat-card">
                    <span>Đánh giá 5 sao</span>
                    <strong>{fiveStarCount}</strong>
                    <small>Lượt đánh giá tích cực</small>
                </div>

                <div className="doctor-review-stat-card">
                    <span>Đánh giá 1–2 sao</span>
                    <strong>{lowRatingCount}</strong>
                    <small>Lượt đánh giá cần lưu ý</small>
                </div>

            </div>

            <div className="doctor-review-panel">

                <div className="doctor-review-panel-heading">
                    <div>
                        <h2>Danh sách đánh giá</h2>
                        <p>
                            Các đánh giá được bệnh nhân gửi
                            cho bạn
                        </p>
                    </div>
                </div>

                <div className="doctor-review-filters">

                    <input
                        type="text"
                        placeholder="Tìm theo tên bệnh nhân, mã lịch hoặc nội dung..."
                        value={keyword}
                        onChange={e => setKeyword(e.target.value)}
                    />

                    <select
                        value={ratingFilter}
                        onChange={e => setRatingFilter(e.target.value)}
                    >
                        <option value="all">Tất cả số sao</option>
                        <option value="5">5 sao</option>
                        <option value="4">4 sao</option>
                        <option value="3">3 sao</option>
                        <option value="2">2 sao</option>
                        <option value="1">1 sao</option>
                    </select>

                </div>

                {loading ? (
                    <div className="doctor-review-empty">
                        Đang tải đánh giá...
                    </div>
                ) : filteredReviews.length === 0 ? (
                    <div className="doctor-review-empty">
                        <div>☆</div>
                        <strong>Chưa có đánh giá nào</strong>
                        <p>
                            {reviews.length === 0
                                ? 'Khi bệnh nhân đánh giá sau khi hoàn thành lịch khám, nội dung sẽ xuất hiện ở đây.'
                                : 'Không tìm thấy đánh giá phù hợp với điều kiện tìm kiếm.'}
                        </p>
                    </div>
                ) : (
                    <div className="doctor-review-list">

                        {filteredReviews.map(review => (
                            <article
                                className="doctor-review-item"
                                key={review.id}
                            >
                                <div className="doctor-review-avatar">
                                    {String(
                                        review.patientName || 'BN'
                                    ).trim().charAt(0).toUpperCase()}
                                </div>

                                <div className="doctor-review-content">

                                    <div className="doctor-review-top">
                                        <div>
                                            <strong>
                                                {review.patientName || 'Bệnh nhân'}
                                            </strong>

                                            <div className="doctor-review-meta">
                                                Mã lịch khám: #
                                                {review.bookingCode ||
                                                    review.appointmentId ||
                                                    '--'}
                                            </div>
                                        </div>

                                        <span className="doctor-review-date">
                                            {formatDate(review.createdAt)}
                                        </span>
                                    </div>

                                    <div className="doctor-review-rating">
                                        <Stars rating={review.rating} />
                                        <strong>
                                            {review.rating}/5
                                        </strong>
                                    </div>

                                    <p className="doctor-review-comment">
                                        {review.content ||
                                            'Bệnh nhân không để lại nội dung nhận xét.'}
                                    </p>

                                </div>
                            </article>
                        ))}

                    </div>
                )}

                <div className="doctor-review-result-count">
                    Hiển thị {filteredReviews.length} / {reviews.length} đánh giá
                </div>

            </div>
        </section>
    );
}
