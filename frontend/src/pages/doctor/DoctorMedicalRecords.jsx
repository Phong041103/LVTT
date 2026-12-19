import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './DoctorMedicalRecords.css';

function getToday() {
    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
    ].join('-');
}

function formatDate(value) {
    if (!value) return '--';

    const [year, month, day] = String(value).split('-');
    return `${day}/${month}/${year}`;
}

function formatTime(value) {
    return value ? String(value).slice(0, 5) : '--';
}

function statusLabel(status) {
    const labels = {
        pending: 'Chờ xử lý',
        confirmed: 'Đã xác nhận',
        completed: 'Đã khám',
        rejected: 'Đã từ chối',
        cancelled: 'Đã hủy'
    };

    return labels[String(status || '').toLowerCase()] || status;
}

export default function DoctorMedicalRecords() {
    const [records, setRecords] = useState([]);
    const [selected, setSelected] = useState(null);

    const [form, setForm] = useState({
        symptoms: '',
        diagnosis: '',
        prescription: '',
        note: ''
    });

    const [keyword, setKeyword] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    async function loadRecords() {
        setLoading(true);
        setError('');

        try {
            const result = await apiRequest(
                '/api/doctor/medical-records'
            );

            setRecords(Array.isArray(result) ? result : []);
        } catch (err) {
            setError(err.message || 'Không thể tải hồ sơ khám bệnh.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadRecords();
    }, []);

    function openRecord(item) {
        setSelected(item);

        setForm({
            symptoms: item.symptoms || '',
            diagnosis: item.diagnosis || '',
            prescription: item.prescription || '',
            note: item.note || ''
        });

        setError('');
        setSuccess('');
    }

    function handleChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (!selected) return;

        if (!form.diagnosis.trim()) {
            setError('Vui lòng nhập chẩn đoán.');
            return;
        }

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            await apiRequest(
                `/api/doctor/appointments/${selected.appointmentId}/medical-record`,
                {
                    method: 'PUT',
                    body: JSON.stringify(form)
                }
            );

            setSuccess('Lưu hồ sơ khám bệnh thành công.');

            await loadRecords();

            setSelected(null);
        } catch (err) {
            setError(err.message || 'Không thể lưu hồ sơ khám bệnh.');
        } finally {
            setSaving(false);
        }
    }


    const filteredRecords = records
        .filter(item => {
            const search = keyword.trim().toLowerCase();

            return (
                !search ||
                String(item.patientName || '').toLowerCase().includes(search) ||
                String(item.bookingCode || '').toLowerCase().includes(search) ||
                String(item.patientPhone || '').toLowerCase().includes(search)
            );
        })
        .sort((a, b) => {

            const today = getToday();

            const dateA = String(a.appointmentDate || '');
            const dateB = String(b.appointmentDate || '');

            // Đưa dữ liệu không có ngày xuống cuối
            if (!dateA && dateB) return 1;
            if (dateA && !dateB) return -1;

            if (!dateA && !dateB) return 0;

            const aIsPast = dateA < today;
            const bIsPast = dateB < today;

            // Ưu tiên hôm nay và các ngày sắp tới
            if (aIsPast !== bIsPast) {
                return aIsPast ? 1 : -1;
            }

            // Ngày hiện tại và tương lai:
            // Ngày gần nhất lên trước
            if (!aIsPast) {
                const dateCompare = dateA.localeCompare(dateB);

                if (dateCompare !== 0) {
                    return dateCompare;
                }
            }

            // Ngày quá khứ:
            // Ngày gần nhất lên trước
            else {
                const dateCompare = dateB.localeCompare(dateA);

                if (dateCompare !== 0) {
                    return dateCompare;
                }
            }

            // Cùng ngày: giờ khám sớm hơn lên trước
            const timeA = String(a.startTime || '00:00:00');
            const timeB = String(b.startTime || '00:00:00');

            return timeA.localeCompare(timeB);
        });


    return (
        <div className="doctor-record-page">
            <div className="doctor-record-heading">
                <div>
                    <h1>Hồ sơ khám bệnh</h1>
                    <p>
                        Quản lý triệu chứng, chẩn đoán và kết quả khám của bệnh nhân.
                    </p>
                </div>
            </div>

            {error && (
                <div className="doctor-record-message error">
                    {error}
                </div>
            )}

            {success && (
                <div className="doctor-record-message success">
                    {success}
                </div>
            )}

            <div className="doctor-record-toolbar">
                <input
                    type="text"
                    placeholder="Tìm theo tên bệnh nhân, mã lịch hoặc số điện thoại..."
                    value={keyword}
                    onChange={event => setKeyword(event.target.value)}
                />
            </div>

            <section className="doctor-record-panel">
                <div className="doctor-record-panel-heading">
                    <div>
                        <h2>Danh sách bệnh nhân</h2>
                        <p>{filteredRecords.length} lịch hẹn</p>
                    </div>
                </div>

                <div className="doctor-record-table-wrap">
                    <table className="doctor-record-table">
                        <thead>
                            <tr>
                                <th>Mã lịch</th>
                                <th>Bệnh nhân</th>
                                <th>Ngày khám</th>
                                <th>Giờ khám</th>
                                <th>Trạng thái</th>
                                <th>Hồ sơ</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="empty">
                                        Đang tải dữ liệu...
                                    </td>
                                </tr>
                            ) : filteredRecords.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="empty">
                                        Không có lịch hẹn phù hợp.
                                    </td>
                                </tr>
                            ) : (
                                filteredRecords.map(item => {
                                    const status = String(
                                        item.appointmentStatus || ''
                                    ).toLowerCase();

                                    const canWrite = [
                                        'confirmed',
                                        'completed'
                                    ].includes(status);

                                    return (
                                        <tr key={item.appointmentId}>
                                            <td>
                                                <strong>{item.bookingCode}</strong>
                                            </td>

                                            <td>
                                                <div className="doctor-record-patient">
                                                    <strong>{item.patientName}</strong>
                                                    <small>{item.patientPhone}</small>
                                                </div>
                                            </td>

                                            <td>{formatDate(item.appointmentDate)}</td>

                                            <td>
                                                {formatTime(item.startTime)}
                                                {' - '}
                                                {formatTime(item.endTime)}
                                            </td>

                                            <td>
                                                <span className={`doctor-record-status ${status}`}>
                                                    {statusLabel(status)}
                                                </span>
                                            </td>

                                            <td>
                                                {item.recordId
                                                    ? 'Đã có hồ sơ'
                                                    : 'Chưa có hồ sơ'}
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="doctor-record-action"
                                                    disabled={!canWrite}
                                                    onClick={() => openRecord(item)}
                                                >
                                                    {item.recordId
                                                        ? 'Xem / Sửa'
                                                        : 'Tạo hồ sơ'}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {selected && (
                <div
                    className="doctor-record-overlay"
                    onClick={() => !saving && setSelected(null)}
                >
                    <div
                        className="doctor-record-modal"
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="doctor-record-modal-heading">
                            <div>
                                <h2>
                                    {selected.recordId
                                        ? 'Cập nhật hồ sơ khám bệnh'
                                        : 'Tạo hồ sơ khám bệnh'}
                                </h2>
                                <p>
                                    {selected.patientName} · {selected.bookingCode}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelected(null)}
                                disabled={saving}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <label>
                                Triệu chứng
                                <textarea
                                    name="symptoms"
                                    value={form.symptoms}
                                    onChange={handleChange}
                                    placeholder="Nhập triệu chứng bệnh nhân..."
                                    rows="3"
                                />
                            </label>

                            <label>
                                Chẩn đoán *
                                <textarea
                                    name="diagnosis"
                                    value={form.diagnosis}
                                    onChange={handleChange}
                                    placeholder="Nhập kết quả chẩn đoán..."
                                    rows="3"
                                    required
                                />
                            </label>

                            <label>
                                Đơn thuốc
                                <textarea
                                    name="prescription"
                                    value={form.prescription}
                                    onChange={handleChange}
                                    placeholder="Nhập tên thuốc, liều dùng và cách sử dụng..."
                                    rows="4"
                                />
                            </label>

                            <label>
                                Ghi chú / Lời dặn
                                <textarea
                                    name="note"
                                    value={form.note}
                                    onChange={handleChange}
                                    placeholder="Nhập lời dặn và hướng dẫn tái khám..."
                                    rows="3"
                                />
                            </label>

                            <div className="doctor-record-modal-actions">
                                <button
                                    type="button"
                                    className="secondary"
                                    onClick={() => setSelected(null)}
                                    disabled={saving}
                                >
                                    Đóng
                                </button>

                                <button
                                    type="submit"
                                    className="primary"
                                    disabled={saving}
                                >
                                    {saving ? 'Đang lưu...' : 'Lưu hồ sơ'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}