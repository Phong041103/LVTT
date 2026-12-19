
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './MedicalRecords.css';

function formatDate(value) {
    if (!value) return '--';

    const parts = String(value).split('-');

    return parts.length === 3
        ? `${parts[2]}/${parts[1]}/${parts[0]}`
        : value;
}

function formatTime(value) {
    return value ? String(value).slice(0, 5) : '--';
}

export default function MedicalRecords() {
    const [records, setRecords] = useState([]);

    const [keyword, setKeyword] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedRecord, setSelectedRecord] = useState(null);

    async function loadRecords() {
        setLoading(true);
        setError('');

        try {
            const result = await apiRequest('/api/admin/medical-records');

            const list = Array.isArray(result)
                ? result
                : Array.isArray(result?.content)
                    ? result.content
                    : [];

            setRecords(list);
        } catch (err) {
            setError(err.message || 'Không thể tải danh sách hồ sơ khám.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadRecords();
    }, []);

    const filteredRecords = useMemo(() => {
        const search = keyword.trim().toLowerCase();

        if (!search) return records;

        return records.filter((record) =>
            String(record.bookingCode || '').toLowerCase().includes(search) ||
            String(record.patientName || '').toLowerCase().includes(search) ||
            String(record.patientPhone || '').toLowerCase().includes(search) ||
            String(record.doctorName || '').toLowerCase().includes(search) ||
            String(record.diagnosis || '').toLowerCase().includes(search) ||
            String(record.symptoms || '').toLowerCase().includes(search)
        );
    }, [records, keyword]);

    return (
        <div className="medical-records-page">

            <div className="medical-records-heading">
                <div>
                    <h1>Hồ sơ khám bệnh</h1>
                    <p>Tra cứu kết quả khám và thông tin điều trị của bệnh nhân</p>
                </div>

            </div>

            {error && (
                <div className="medical-record-message error">
                    {error}
                </div>
            )}

            <div className="medical-record-summary">
                <div>
                    <span>Tổng hồ sơ khám</span>
                    <strong>{records.length}</strong>
                </div>

                <div>
                    <span>Kết quả tìm kiếm</span>
                    <strong>{filteredRecords.length}</strong>
                </div>
            </div>

            <div className="medical-record-toolbar">
                <input
                    type="text"
                    placeholder="Tìm mã lịch, bệnh nhân, bác sĩ, triệu chứng hoặc chẩn đoán..."
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                />
            </div>

            <div className="medical-record-table-wrapper">
                <table className="medical-record-table">
                    <thead>
                        <tr>
                            <th>Mã lịch khám</th>
                            <th>Bệnh nhân</th>
                            <th>Bác sĩ</th>
                            <th>Ngày khám</th>
                            <th>Chẩn đoán</th>
                            <th>Chi tiết</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="medical-record-empty">
                                    Đang tải hồ sơ khám...
                                </td>
                            </tr>
                        ) : filteredRecords.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="medical-record-empty">
                                    Không tìm thấy hồ sơ khám bệnh.
                                </td>
                            </tr>
                        ) : (
                            filteredRecords.map((record) => (
                                <tr key={record.id}>

                                    <td>{record.bookingCode || '--'}</td>

                                    <td>
                                        <strong>{record.patientName || '--'}</strong>
                                        <small>{record.patientPhone || '--'}</small>
                                    </td>

                                    <td>{record.doctorName || '--'}</td>

                                    <td>{formatDate(record.appointmentDate)}</td>

                                    <td className="medical-record-diagnosis">
                                        {record.diagnosis || 'Chưa có chẩn đoán'}
                                    </td>

                                    <td>
                                        <button
                                            className="medical-record-detail-button"
                                            onClick={() => setSelectedRecord(record)}
                                        >
                                            Xem hồ sơ
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <p className="medical-record-result-count">
                Hiển thị {filteredRecords.length} / {records.length} hồ sơ
            </p>

            {selectedRecord && (
                <div
                    className="medical-record-modal-overlay"
                    onClick={() => setSelectedRecord(null)}
                >
                    <div
                        className="medical-record-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="medical-record-modal-header">
                            <div>
                                <h2>Chi tiết hồ sơ khám bệnh</h2>
                                <p>Mã hồ sơ: #{selectedRecord.id}</p>
                            </div>

                            <button
                                className="medical-record-close"
                                onClick={() => setSelectedRecord(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="medical-record-patient-info">
                            <h3>Thông tin khám</h3>

                            <div>
                                <span>Mã lịch khám</span>
                                <strong>{selectedRecord.bookingCode || '--'}</strong>
                            </div>

                            <div>
                                <span>Bệnh nhân</span>
                                <strong>{selectedRecord.patientName || '--'}</strong>
                            </div>

                            <div>
                                <span>Số điện thoại</span>
                                <strong>{selectedRecord.patientPhone || '--'}</strong>
                            </div>

                            <div>
                                <span>Bác sĩ</span>
                                <strong>{selectedRecord.doctorName || '--'}</strong>
                            </div>

                            <div>
                                <span>Ngày khám</span>
                                <strong>{formatDate(selectedRecord.appointmentDate)}</strong>
                            </div>

                            <div>
                                <span>Giờ khám</span>
                                <strong>{formatTime(selectedRecord.appointmentTime)}</strong>
                            </div>
                        </div>

                        <div className="medical-record-content">
                            <div>
                                <h3>Triệu chứng</h3>
                                <p>{selectedRecord.symptoms || 'Chưa có thông tin'}</p>
                            </div>

                            <div>
                                <h3>Chẩn đoán</h3>
                                <p>{selectedRecord.diagnosis || 'Chưa có thông tin'}</p>
                            </div>

                            <div>
                                <h3>Đơn thuốc</h3>
                                <p>{selectedRecord.prescription || 'Chưa có thông tin'}</p>
                            </div>

                            <div>
                                <h3>Ghi chú</h3>
                                <p>{selectedRecord.note || 'Không có ghi chú'}</p>
                            </div>
                        </div>

                        <div className="medical-record-modal-actions">
                            <button onClick={() => setSelectedRecord(null)}>
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
