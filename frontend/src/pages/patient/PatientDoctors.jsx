
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { resolveMediaUrl } from '../../api/apiClient';

import {
    getPublicDoctors,
    getPublicSpecialties
} from '../../api/publicApi';

import './PatientCatalog.css';

function formatCurrency(value) {
    if (value === null || value === undefined || value === '') {
        return 'Liên hệ';
    }

    const amount = Number(value);

    if (!Number.isFinite(amount)) return 'Liên hệ';

    return new Intl.NumberFormat('vi-VN').format(amount) + ' đ';
}

export default function PatientDoctors() {
    const [searchParams, setSearchParams] = useSearchParams();

    const specialtyId = searchParams.get('specialtyId') || '';
    const keyword = searchParams.get('q') || '';

    const [searchText, setSearchText] = useState(keyword);

    const [specialties, setSpecialties] = useState([]);
    const [doctors, setDoctors] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 9;

    // Lấy danh sách chuyên khoa
    useEffect(() => {
        getPublicSpecialties()
            .then(data => {
                setSpecialties(
                    Array.isArray(data) ? data : []
                );
            })
            .catch(err => {
                console.error('Lỗi tải chuyên khoa:', err);
            });
    }, []);

    // Đồng bộ ô tìm kiếm khi URL thay đổi
    useEffect(() => {
        setSearchText(keyword);
    }, [keyword]);

    // Lấy bác sĩ từ Backend
    useEffect(() => {
        let cancelled = false;

        setLoading(true);
        setError('');

        getPublicDoctors({
            specialtyId,
            keyword
        })
            .then(data => {
                if (!cancelled) {
                    setDoctors(
                        Array.isArray(data) ? data : []
                    );

                    setCurrentPage(1);
                }
            })
            .catch(err => {
                if (!cancelled) {
                    setDoctors([]);
                    setError(
                        err.message || 'Không tải được danh sách bác sĩ.'
                    );
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [specialtyId, keyword]);

    // Tính phân trang
    const totalPages = Math.max(
        1,
        Math.ceil(doctors.length / pageSize)
    );

    const paginatedDoctors = useMemo(() => {
        const start = (currentPage - 1) * pageSize;

        return doctors.slice(start, start + pageSize);
    }, [doctors, currentPage]);

    function handleSearch(event) {
        event.preventDefault();

        const params = new URLSearchParams(searchParams);

        if (searchText.trim()) {
            params.set('q', searchText.trim());
        } else {
            params.delete('q');
        }

        setCurrentPage(1);
        setSearchParams(params);
    }

    function handleSpecialtyChange(value) {
        const params = new URLSearchParams(searchParams);

        if (value) {
            params.set('specialtyId', value);
        } else {
            params.delete('specialtyId');
        }

        setCurrentPage(1);
        setSearchParams(params);
    }

    function clearFilters() {
        setSearchText('');
        setCurrentPage(1);
        setSearchParams({});
    }

    return (
        <div className="patient-catalog">

            {/* HERO */}
            <section className="catalog-hero">
                <div className="patient-container">

                    <span>DT01 CLINIC / ĐỘI NGŨ BÁC SĨ</span>

                    <h1>Tìm kiếm bác sĩ</h1>

                    <p>
                        Tham khảo thông tin bác sĩ, chuyên môn,
                        kinh nghiệm và chi phí khám bệnh.
                    </p>

                </div>
            </section>

            {/* CONTENT */}
            <section className="catalog-section">
                <div className="patient-container">

                    {/* FILTER */}
                    <div className="doctor-search-panel">

                        <form
                            className="doctor-search-form"
                            onSubmit={handleSearch}
                        >
                            <span className="material-symbols-outlined">
                                search
                            </span>

                            <input
                                value={searchText}
                                onChange={e =>
                                    setSearchText(e.target.value)
                                }
                                placeholder="Nhập tên bác sĩ..."
                            />

                            <button type="submit">
                                Tìm kiếm
                            </button>
                        </form>

                        <select
                            value={specialtyId}
                            onChange={e =>
                                handleSpecialtyChange(e.target.value)
                            }
                        >
                            <option value="">Tất cả chuyên khoa</option>

                            {specialties.map(item => (
                                <option
                                    key={item.id}
                                    value={item.id}
                                >
                                    {item.name}
                                </option>
                            ))}
                        </select>

                        <button
                            type="button"
                            className="clear-filter"
                            onClick={clearFilters}
                        >
                            Xóa bộ lọc
                        </button>

                    </div>

                    {/* HEADING */}
                    <div className="catalog-heading">
                        <div>
                            <small>ĐỘI NGŨ CHUYÊN MÔN</small>
                            <h2>Danh sách bác sĩ</h2>
                            <p>
                                Tìm được {doctors.length} bác sĩ phù hợp.
                            </p>
                        </div>
                    </div>

                    {/* DOCTORS */}
                    {loading ? (
                        <div className="catalog-state">
                            Đang tải danh sách bác sĩ...
                        </div>
                    ) : error ? (
                        <div className="catalog-state error">
                            {error}
                        </div>
                    ) : doctors.length === 0 ? (
                        <div className="catalog-state">
                            Không tìm thấy bác sĩ phù hợp.
                        </div>
                    ) : (
                        <>
                            <div className="catalog-doctor-grid">

                                {paginatedDoctors.map(doctor => (
                                    <article
                                        className="catalog-doctor-card"
                                        key={doctor.id}
                                    >

                                        <div className="catalog-doctor-profile">

                                            {doctor.photoUrl ? (
                                                <img
                                                    src={resolveMediaUrl(doctor.photoUrl)}
                                                    alt={doctor.name}
                                                />
                                            ) : (
                                                <div className="catalog-doctor-placeholder">
                                                    {doctor.name?.charAt(0) || 'B'}
                                                </div>
                                            )}

                                            <div>
                                                <span className="catalog-tag">
                                                    {doctor.specialtyName}
                                                </span>

                                                <h3>
                                                    {doctor.degree
                                                        ? `${doctor.degree} `
                                                        : ''}
                                                    {doctor.name}
                                                </h3>

                                                <p>
                                                    {doctor.experienceYears ?? 0}
                                                    {' năm kinh nghiệm'}
                                                </p>
                                            </div>

                                        </div>

                                        <div className="catalog-doctor-rating">
                                            <span className="material-symbols-outlined">
                                                star
                                            </span>

                                            {Number(doctor.reviewCount) > 0
                                                ? `${Number(doctor.averageRating || 0).toFixed(1)} (${doctor.reviewCount} đánh giá)`
                                                : 'Chưa có đánh giá'}
                                        </div>

                                        <div className="catalog-doctor-price">
                                            <span>Giá khám</span>
                                            <strong>
                                                {formatCurrency(doctor.fee)}
                                            </strong>
                                        </div>

                                        <Link
                                            className="catalog-detail-button"
                                            to={`/doctors/${doctor.id}`}
                                        >
                                            Xem chi tiết bác sĩ
                                            <span className="material-symbols-outlined">
                                                arrow_forward
                                            </span>
                                        </Link>

                                    </article>
                                ))}

                            </div>

                            {/* PAGINATION */}
                            <div className="catalog-pagination">

                                <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() =>
                                        setCurrentPage(page => page - 1)
                                    }
                                >
                                    <span className="material-symbols-outlined">
                                        chevron_left
                                    </span>
                                    Trước
                                </button>

                                <span>
                                    Trang {currentPage} / {totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={currentPage >= totalPages}
                                    onClick={() =>
                                        setCurrentPage(page => page + 1)
                                    }
                                >
                                    Sau
                                    <span className="material-symbols-outlined">
                                        chevron_right
                                    </span>
                                </button>

                            </div>
                        </>
                    )}

                </div>
            </section>

        </div>
    );
}
