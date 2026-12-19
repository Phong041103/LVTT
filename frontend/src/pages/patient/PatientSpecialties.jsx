
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { getPublicSpecialties } from '../../api/publicApi';

import './PatientCatalog.css';

function getIcon(name = '') {
    const value = name.toLowerCase();

    if (value.includes('tim')) return 'cardiology';
    if (value.includes('nhi')) return 'child_care';
    if (value.includes('xương')) return 'orthopedics';
    if (value.includes('thần kinh')) return 'neurology';
    if (value.includes('sản')) return 'pregnant_woman';
    if (value.includes('tiêu hóa')) return 'gastroenterology';
    if (value.includes('da liễu')) return 'dermatology';

    return 'medical_services';
}

export default function PatientSpecialties() {
    const [specialties, setSpecialties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;

        getPublicSpecialties()
            .then(data => {
                if (!cancelled) {
                    setSpecialties(
                        Array.isArray(data) ? data : []
                    );
                }
            })
            .catch(err => {
                if (!cancelled) {
                    setError(
                        err.message || 'Không tải được danh sách chuyên khoa.'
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
    }, []);

    return (
        <div className="patient-catalog">

            <section className="catalog-hero">
                <div className="patient-container">
                    <span>DT01 CLINIC / CHUYÊN KHOA</span>

                    <h1>Danh sách chuyên khoa</h1>

                    <p>
                        Tìm hiểu các chuyên khoa và lựa chọn bác sĩ
                        phù hợp với nhu cầu khám bệnh của bạn.
                    </p>
                </div>
            </section>

            <section className="catalog-section">
                <div className="patient-container">

                    <div className="catalog-heading">
                        <div>
                            <small>DỊCH VỤ Y TẾ</small>
                            <h2>Các chuyên khoa khám bệnh</h2>
                            <p>
                                Lựa chọn một chuyên khoa để xem đội ngũ bác sĩ.
                            </p>
                        </div>

                        <span>
                            {specialties.length} chuyên khoa
                        </span>
                    </div>

                    {loading ? (
                        <div className="catalog-state">
                            Đang tải danh sách chuyên khoa...
                        </div>
                    ) : error ? (
                        <div className="catalog-state error">
                            {error}
                        </div>
                    ) : specialties.length === 0 ? (
                        <div className="catalog-state">
                            Chưa có chuyên khoa nào.
                        </div>
                    ) : (
                        <div className="catalog-specialty-grid">

                            {specialties.map(item => (
                                <article
                                    className="catalog-specialty-card"
                                    key={item.id}
                                >
                                    <div className="catalog-specialty-icon">
                                        <span className="material-symbols-outlined">
                                            {getIcon(item.name)}
                                        </span>
                                    </div>

                                    <h3>{item.name}</h3>

                                    <p>
                                        {item.description ||
                                            'Khám và tư vấn các vấn đề sức khỏe.'}
                                    </p>

                                    <div className="catalog-specialty-bottom">
                                        <span>
                                            {item.doctorCount ?? 0} bác sĩ
                                        </span>

                                        <Link
                                            to={`/doctors?specialtyId=${item.id}`}
                                        >
                                            Xem bác sĩ
                                            <span className="material-symbols-outlined">
                                                arrow_forward
                                            </span>
                                        </Link>
                                    </div>
                                </article>
                            ))}

                        </div>
                    )}

                </div>
            </section>

        </div>
    );
}
