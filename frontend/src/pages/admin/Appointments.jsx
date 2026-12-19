import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './Appointments.css';

function statusLabel(status) {
    switch (String(status || '').toLowerCase()) {
        case 'pending':
            return 'Chờ xử lý';
        case 'confirmed':
            return 'Đã xác nhận';
        case 'rejected':
            return 'Đã từ chối';
        case 'cancelled':
            return 'Đã hủy';
        case 'completed':
            return 'Đã khám';
        case 'awaiting_payment':
            return 'Chờ thanh toán';
        default:
            return status || 'Không xác định';
    }
}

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

function getTodayLocal() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function toArray(result) {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.content)) return result.content;
    return [];
}

export default function Appointments() {
    const [appointments, setAppointments] = useState([]);

    const [keyword, setKeyword] = useState('');
    const [dateFilter, setDateFilter] = useState(getTodayLocal());
    const [doctorFilter, setDoctorFilter] = useState('all');
    const [showAllAppointments, setShowAllAppointments] = useState(false);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cancellingId, setCancellingId] = useState(null);

    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [success, setSuccess] = useState('');

    const [rescheduleAppointment, setRescheduleAppointment] = useState(null);
    const [availableSlots, setAvailableSlots] = useState([]);
    const [selectedSlotId, setSelectedSlotId] = useState('');

    const [slotsLoading, setSlotsLoading] = useState(false);
    const [rescheduleSaving, setRescheduleSaving] = useState(false);
    const [rescheduleError, setRescheduleError] = useState('');

    // Dữ liệu và trạng thái của form thêm lịch khám
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createDataLoading, setCreateDataLoading] = useState(false);
    const [createSaving, setCreateSaving] = useState(false);
    const [createError, setCreateError] = useState('');

    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [schedules, setSchedules] = useState([]);

    const [patientSearch, setPatientSearch] = useState('');
    const [doctorSearch, setDoctorSearch] = useState('');
    const [showPatientResults, setShowPatientResults] = useState(false);
    const [showDoctorResults, setShowDoctorResults] = useState(false);

    const [createForm, setCreateForm] = useState({
        informationId: '',
        doctorId: '',
        date: '',
        slotId: '',
        reason: ''
    });

    // ============================
    // TẢI DANH SÁCH LỊCH KHÁM
    // ============================

    async function loadAppointments() {
        setLoading(true);
        setError('');

        try {
            const result = await apiRequest('/api/admin/appointments');
            setAppointments(toArray(result));
        } catch (err) {
            setError(err.message || 'Không thể tải danh sách lịch khám.');
        } finally {
            setLoading(false);
        }
    }

    // ============================
    // THÊM LỊCH KHÁM
    // ============================

    // Mở form và tải danh sách bệnh nhân, bác sĩ, lịch làm việc
    async function openCreateModal() {
        setShowCreateModal(true);
        setCreateError('');

        setCreateForm({
            informationId: '',
            doctorId: '',
            date: '',
            slotId: '',
            reason: ''
        });
        setPatientSearch('');
        setDoctorSearch('');
        setShowPatientResults(false);
        setShowDoctorResults(false);

        setCreateDataLoading(true);

        try {
            const [patientResult, doctorResult, scheduleResult] =
                await Promise.all([
                    apiRequest('/api/admin/patients'),
                    apiRequest('/api/admin/doctors'),
                    apiRequest('/api/admin/schedules')
                ]);

            setPatients(toArray(patientResult));
            setDoctors(toArray(doctorResult));
            setSchedules(toArray(scheduleResult));

        } catch (err) {
            setCreateError(
                err.message || 'Không thể tải dữ liệu để thêm lịch khám.'
            );
        } finally {
            setCreateDataLoading(false);
        }
    }

    // Đóng form thêm lịch
    function closeCreateModal() {
        if (createSaving) return;

        setShowCreateModal(false);
        setCreateError('');

        setCreateForm({
            informationId: '',
            doctorId: '',
            date: '',
            slotId: '',
            reason: ''
        });
        setPatientSearch('');
        setDoctorSearch('');
        setShowPatientResults(false);
        setShowDoctorResults(false);
    }

    // Xử lý thay đổi dữ liệu form
    function handleCreateFormChange(event) {
        const { name, value } = event.target;

        setCreateForm(previous => ({
            ...previous,
            [name]: value,
            ...(name === 'doctorId' || name === 'date'
                ? { slotId: '' }
                : {})
        }));
    }

    // Lấy tên bệnh nhân
    function getPatientName(patient) {
        return patient.name ||
            patient.patientName ||
            'Không có tên';
    }

    // Lấy mã hồ sơ bệnh nhân
    function getPatientInformationId(patient) {
        return patient.informationId ?? patient.id;
    }

    // Lấy tên bác sĩ
    function getDoctorName(doctor) {
        return doctor.name ||
            doctor.email ||
            `Bác sĩ #${doctor.id}`;
    }

    // Lọc bệnh nhân theo tên hoặc số điện thoại
    const filteredPatients = patients.filter(patient => {
        const keyword = patientSearch.trim().toLowerCase();

        return (
            !keyword ||
            getPatientName(patient).toLowerCase().includes(keyword) ||
            String(patient.phone || patient.patientPhone || '')
                .toLowerCase()
                .includes(keyword)
        );
    });

    // Lọc bác sĩ theo tên, email hoặc chuyên khoa
    const filteredDoctors = doctors.filter(doctor => {
        const keyword = doctorSearch.trim().toLowerCase();

        const specialty =
            doctor.specialtyName ||
            doctor.specialty?.name ||
            '';

        return (
            !keyword ||
            getDoctorName(doctor).toLowerCase().includes(keyword) ||
            String(doctor.email || '').toLowerCase().includes(keyword) ||
            String(specialty).toLowerCase().includes(keyword)
        );
    });
    // Chỉ hiển thị slot còn trống của bác sĩ và ngày đã chọn.
    // Backend vẫn phải kiểm tra lại slot trước khi lưu.
    const createAvailableSlots = useMemo(() => {
        if (!createForm.doctorId || !createForm.date) {
            return [];
        }

        return schedules
            .filter(schedule =>
                String(
                    schedule.doctorId ??
                    schedule.doctor?.id ??
                    ''
                ) === createForm.doctorId &&
                String(schedule.date || '') === createForm.date
            )
            .flatMap(schedule =>
                (schedule.slots || [])
                    .filter(
                        slot =>
                            String(slot.status || '').toLowerCase() ===
                            'available'
                    )
                    .map(slot => ({
                        id: slot.id ?? slot.slotId,
                        startTime: slot.startTime,
                        endTime: slot.endTime
                    }))
                    .filter(slot => slot.id != null)
            )
            .sort((a, b) =>
                String(a.startTime).localeCompare(String(b.startTime))
            );
    }, [schedules, createForm.doctorId, createForm.date]);

    // Gửi yêu cầu thêm lịch khám
    async function handleCreateAppointment(event) {
        event.preventDefault();
        setCreateError('');

        if (!createForm.informationId) {
            setCreateError('Vui lòng chọn bệnh nhân.');
            return;
        }

        if (!createForm.doctorId) {
            setCreateError('Vui lòng chọn bác sĩ.');
            return;
        }

        if (!createForm.date) {
            setCreateError('Vui lòng chọn ngày khám.');
            return;
        }

        if (!createForm.slotId) {
            setCreateError('Vui lòng chọn khung giờ khám.');
            return;
        }

        setCreateSaving(true);
        setError('');
        setSuccess('');

        try {
            const result = await apiRequest('/api/admin/appointments', {
                method: 'POST',
                body: JSON.stringify({
                    informationId: Number(createForm.informationId),
                    slotId: Number(createForm.slotId),
                    reason: createForm.reason.trim() || null
                })
            });

            setShowCreateModal(false);

            setCreateForm({
                informationId: '',
                doctorId: '',
                date: '',
                slotId: '',
                reason: ''
            });

            setSuccess(
                result?.message || 'Thêm lịch khám thành công.'
            );

            await loadAppointments();

        } catch (err) {
            setCreateError(
                err.message || 'Không thể thêm lịch khám.'
            );
        } finally {
            setCreateSaving(false);
        }
    }

    // ============================
    // HỦY LỊCH KHÁM
    // ============================

    async function handleCancelAppointment(appointment) {
        const status = String(
            appointment.status || ''
        ).toLowerCase();

        if (status !== 'pending' && status !== 'confirmed') {
            setError('Lịch khám này không thể hủy.');
            return;
        }

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn hủy lịch khám ${appointment.bookingCode || `#${appointment.id}`
            } của bệnh nhân ${appointment.patientName || ''}?`
        );

        if (!confirmed) return;

        setError('');
        setSuccess('');
        setCancellingId(appointment.id);

        try {
            const result = await apiRequest(
                `/api/admin/appointments/${appointment.id}/cancel`,
                {
                    method: 'PATCH'
                }
            );

            setSuccess(
                result.message || 'Hủy lịch khám thành công.'
            );

            setSelectedAppointment(null);

            await loadAppointments();

        } catch (err) {
            setError(
                err.message || 'Không thể hủy lịch khám.'
            );
        } finally {
            setCancellingId(null);
        }
    }

    // ============================
    // ĐỔI LỊCH KHÁM
    // ============================

    // Mở cửa sổ đổi lịch và tải các khung giờ còn trống
    async function openRescheduleModal(item) {
        setSelectedAppointment(null);
        setRescheduleAppointment(item);

        setAvailableSlots([]);
        setSelectedSlotId('');
        setRescheduleError('');
        setSlotsLoading(true);

        try {
            const result = await apiRequest(
                `/api/admin/appointments/${item.id}/available-slots`
            );

            const list = Array.isArray(result)
                ? result
                : Array.isArray(result?.content)
                    ? result.content
                    : [];

            setAvailableSlots(list);

        } catch (err) {
            setRescheduleError(
                err.message || 'Không thể tải khung giờ trống.'
            );
        } finally {
            setSlotsLoading(false);
        }
    }

    // Đóng cửa sổ đổi lịch
    function closeRescheduleModal() {
        setRescheduleAppointment(null);
        setAvailableSlots([]);
        setSelectedSlotId('');
        setRescheduleError('');
    }

    // Xác nhận đổi lịch
    async function handleReschedule(event) {
        event.preventDefault();

        if (!selectedSlotId) {
            setRescheduleError('Vui lòng chọn khung giờ mới.');
            return;
        }

        setRescheduleSaving(true);
        setRescheduleError('');
        setSuccess('');

        try {
            await apiRequest(
                `/api/admin/appointments/${rescheduleAppointment.id}/reschedule`,
                {
                    method: 'PATCH',
                    body: JSON.stringify({
                        slotId: Number(selectedSlotId)
                    })
                }
            );

            closeRescheduleModal();

            setSuccess('Đổi lịch hẹn thành công.');

            await loadAppointments();

        } catch (err) {
            setRescheduleError(
                err.message || 'Không thể đổi lịch hẹn.'
            );
        } finally {
            setRescheduleSaving(false);
        }
    }

    // ============================
    // KHỞI TẠO
    // ============================

    useEffect(() => {
        loadAppointments();
    }, []);

    // ============================
    // TÌM KIẾM VÀ LỌC
    // ============================

    const filteredAppointments = useMemo(() => {
        const search = keyword.trim().toLowerCase();

        return appointments.filter(item => {
            const matchesKeyword =
                !search ||
                String(item.bookingCode || '')
                    .toLowerCase()
                    .includes(search) ||
                String(item.patientName || '')
                    .toLowerCase()
                    .includes(search) ||
                String(item.patientPhone || '')
                    .toLowerCase()
                    .includes(search) ||
                String(item.doctorName || '')
                    .toLowerCase()
                    .includes(search);

            const matchesDate =
                showAllAppointments ||
                String(item.appointmentDate || '') === dateFilter;

            const doctorKey = String(
                item.doctorId ?? item.doctorName ?? ''
            );

            const matchesDoctor =
                doctorFilter === 'all' ||
                doctorKey === doctorFilter;

            return (
                matchesKeyword &&
                matchesDate &&
                matchesDoctor
            );
        });
    }, [
        appointments,
        keyword,
        dateFilter,
        doctorFilter,
        showAllAppointments
    ]);

    // Lấy danh sách bác sĩ để tạo bộ lọc
    const doctorFilterOptions = useMemo(() => {
        const options = new Map();

        appointments.forEach(item => {
            const key = String(
                item.doctorId ?? item.doctorName ?? ''
            );

            if (key && !options.has(key)) {
                options.set(
                    key,
                    item.doctorName || `Bác sĩ #${key}`
                );
            }
        });

        return Array.from(
            options,
            ([value, label]) => ({ value, label })
        );
    }, [appointments]);

    // Thống kê
    const pendingCount = appointments.filter(
        item =>
            String(item.status || '').toLowerCase() === 'pending'
    ).length;

    const confirmedCount = appointments.filter(
        item =>
            String(item.status || '').toLowerCase() === 'confirmed'
    ).length;

    const completedCount = appointments.filter(
        item =>
            String(item.status || '').toLowerCase() === 'completed'
    ).length;

    // ============================
    // GIAO DIỆN
    // ============================

    return (
        <div className="appointments-page">

            {/* Tiêu đề và nút thao tác */}
            <div className="appointments-heading">
                <div>
                    <h1>Quản lý lịch khám</h1>
                    <p>
                        Theo dõi và quản lý lịch hẹn của phòng khám
                    </p>
                </div>

                <div className="appointment-heading-actions">


                    <button
                        type="button"
                        className="appointment-create-button"
                        onClick={openCreateModal}
                        disabled={createDataLoading || createSaving}
                    >
                        + Thêm lịch khám
                    </button>
                </div>
            </div>

            {/* Thông báo lỗi */}
            {error && (
                <div className="appointment-message error">
                    {error}
                </div>
            )}

            {/* Thông báo thành công */}
            {success && (
                <div className="appointment-message success">
                    {success}
                </div>
            )}

            {/* Thống kê */}
            <div className="appointment-summary">
                <div>
                    <span>Tổng lịch hẹn</span>
                    <strong>{appointments.length}</strong>
                </div>

                <div>
                    <span>Chờ xử lý</span>
                    <strong>{pendingCount}</strong>
                </div>

                <div>
                    <span>Đã xác nhận</span>
                    <strong>{confirmedCount}</strong>
                </div>

                <div>
                    <span>Đã khám</span>
                    <strong>{completedCount}</strong>
                </div>
            </div>

            {/* Tìm kiếm và bộ lọc */}
            <div className="appointment-toolbar">
                <input
                    type="text"
                    placeholder="Tìm mã lịch, bệnh nhân, bác sĩ, số điện thoại..."
                    value={keyword}
                    onChange={event => setKeyword(event.target.value)}
                />

                <input
                    type="date"
                    aria-label="Lọc theo ngày khám"
                    value={dateFilter}
                    disabled={showAllAppointments}
                    onChange={event => setDateFilter(event.target.value)}
                />

                <select
                    value={doctorFilter}
                    onChange={event => setDoctorFilter(event.target.value)}
                    aria-label="Lọc theo bác sĩ"
                >
                    <option value="all">Tất cả bác sĩ</option>

                    {doctorFilterOptions.map(doctor => (
                        <option
                            key={doctor.value}
                            value={doctor.value}
                        >
                            {doctor.label}
                        </option>
                    ))}
                </select>

                <label className="appointment-all-filter">
                    <input
                        type="checkbox"
                        checked={showAllAppointments}
                        onChange={event => {
                            const checked = event.target.checked;

                            setShowAllAppointments(checked);

                            if (!checked) {
                                setDateFilter(getTodayLocal());
                            } else {
                                setDateFilter('');
                            }
                        }}
                    />
                    <span>Xem tất cả các lịch</span>
                </label>
            </div>

            {/* Bảng danh sách lịch khám */}
            <div className="appointment-table-wrapper">
                <table className="appointment-table">
                    <thead>
                        <tr>
                            <th>Mã lịch</th>
                            <th>Bệnh nhân</th>
                            <th>Bác sĩ</th>
                            <th>Chuyên khoa</th>
                            <th>Ngày khám</th>
                            <th>Giờ khám</th>
                            <th>Trạng thái</th>
                            <th>Chi tiết</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td
                                    colSpan="8"
                                    className="appointment-empty"
                                >
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : filteredAppointments.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="8"
                                    className="appointment-empty"
                                >
                                    Không tìm thấy lịch khám.
                                </td>
                            </tr>
                        ) : (
                            filteredAppointments.map(item => (
                                <tr key={item.id}>
                                    <td className="appointment-code">
                                        {item.bookingCode || `#${item.id}`}
                                    </td>

                                    <td>
                                        <strong>
                                            {item.patientName || '--'}
                                        </strong>
                                        <small>
                                            {item.patientPhone || '--'}
                                        </small>
                                    </td>

                                    <td>{item.doctorName || '--'}</td>

                                    <td>{item.specialtyName || '--'}</td>

                                    <td>
                                        {formatDate(item.appointmentDate)}
                                    </td>

                                    <td>
                                        {formatTime(item.startTime)}
                                        {' - '}
                                        {formatTime(item.endTime)}
                                    </td>

                                    <td>
                                        <span
                                            className={`appointment-status ${String(
                                                item.status || ''
                                            ).toLowerCase()}`}
                                        >
                                            {statusLabel(item.status)}
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            className="appointment-detail-button"
                                            onClick={() =>
                                                setSelectedAppointment(item)
                                            }
                                        >
                                            Xem
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <p className="appointment-result-count">
                Hiển thị {filteredAppointments.length} / {appointments.length} lịch hẹn
            </p>

            {/* ============================
                MODAL THÊM LỊCH KHÁM
            ============================ */}

            {showCreateModal && (
                <div
                    className="appointment-modal-overlay"
                    onClick={closeCreateModal}
                >
                    <div
                        className="appointment-modal appointment-create-modal"
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="appointment-modal-header">
                            <div>
                                <h2>Thêm lịch khám</h2>
                                <p>
                                    Chọn bệnh nhân, bác sĩ và khung giờ còn trống.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="appointment-close"
                                onClick={closeCreateModal}
                                disabled={createSaving}
                            >
                                ×
                            </button>
                        </div>

                        {createDataLoading ? (
                            <p className="appointment-create-loading">
                                Đang tải dữ liệu...
                            </p>
                        ) : (
                            <form
                                className="appointment-create-form"
                                onSubmit={handleCreateAppointment}
                            >
                                {/* Tìm kiếm và chọn bệnh nhân */}
                                <div className="appointment-form-group appointment-search-group">
                                    <label htmlFor="createPatientSearch">
                                        Bệnh nhân *
                                    </label>

                                    <div className="appointment-search-box">
                                        <input
                                            id="createPatientSearch"
                                            type="text"
                                            value={patientSearch}
                                            placeholder="Nhập tên hoặc số điện thoại bệnh nhân..."
                                            autoComplete="off"
                                            disabled={createSaving}
                                            onFocus={() => setShowPatientResults(true)}
                                            onChange={event => {
                                                setPatientSearch(event.target.value);
                                                setCreateForm(previous => ({
                                                    ...previous,
                                                    informationId: ''
                                                }));
                                                setShowPatientResults(true);
                                            }}
                                        />

                                        {patientSearch && (
                                            <button
                                                type="button"
                                                className="appointment-search-clear"
                                                onClick={() => {
                                                    setPatientSearch('');
                                                    setCreateForm(previous => ({
                                                        ...previous,
                                                        informationId: ''
                                                    }));
                                                    setShowPatientResults(true);
                                                }}
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>

                                    {showPatientResults && !createForm.informationId && (
                                        <div className="appointment-search-results">
                                            {filteredPatients.length > 0 ? (
                                                filteredPatients.slice(0, 8).map(patient => {
                                                    const informationId =
                                                        getPatientInformationId(patient);

                                                    return (
                                                        <button
                                                            type="button"
                                                            key={informationId}
                                                            className="appointment-search-option"
                                                            onClick={() => {
                                                                setCreateForm(previous => ({
                                                                    ...previous,
                                                                    informationId: String(informationId)
                                                                }));

                                                                setPatientSearch(getPatientName(patient));
                                                                setShowPatientResults(false);
                                                            }}
                                                        >
                                                            <span className="appointment-search-avatar">
                                                                {getPatientName(patient).charAt(0).toUpperCase()}
                                                            </span>

                                                            <span className="appointment-search-option-info">
                                                                <strong>{getPatientName(patient)}</strong>
                                                                <small>
                                                                    {patient.phone ||
                                                                        patient.patientPhone ||
                                                                        'Chưa có số điện thoại'}
                                                                </small>
                                                            </span>
                                                        </button>
                                                    );
                                                })
                                            ) : (
                                                <div className="appointment-search-empty">
                                                    Không tìm thấy bệnh nhân phù hợp.
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {createForm.informationId && (
                                        <small className="appointment-search-selected">
                                        </small>
                                    )}

                                    {patients.length === 0 && (
                                        <small>Chưa có hồ sơ bệnh nhân để chọn.</small>
                                    )}
                                </div>

                                {/* Chọn bác sĩ */}
                                {/* Tìm kiếm và chọn bác sĩ */}
                                <div className="appointment-form-group appointment-search-group">
                                    <label htmlFor="createDoctorSearch">
                                        Bác sĩ *
                                    </label>

                                    <div className="appointment-search-box">
                                        <input
                                            id="createDoctorSearch"
                                            type="text"
                                            value={doctorSearch}
                                            placeholder="Nhập tên, email hoặc chuyên khoa bác sĩ..."
                                            autoComplete="off"
                                            disabled={createSaving}
                                            onFocus={() => setShowDoctorResults(true)}
                                            onChange={event => {
                                                setDoctorSearch(event.target.value);

                                                setCreateForm(previous => ({
                                                    ...previous,
                                                    doctorId: '',
                                                    slotId: ''
                                                }));

                                                setShowDoctorResults(true);
                                            }}
                                        />

                                        {doctorSearch && (
                                            <button
                                                type="button"
                                                className="appointment-search-clear"
                                                onClick={() => {
                                                    setDoctorSearch('');

                                                    setCreateForm(previous => ({
                                                        ...previous,
                                                        doctorId: '',
                                                        slotId: ''
                                                    }));

                                                    setShowDoctorResults(true);
                                                }}
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>

                                    {showDoctorResults && !createForm.doctorId && (
                                        <div className="appointment-search-results">
                                            {filteredDoctors.length > 0 ? (
                                                filteredDoctors.slice(0, 8).map(doctor => (
                                                    <button
                                                        type="button"
                                                        key={doctor.id}
                                                        className="appointment-search-option"
                                                        onClick={() => {
                                                            setCreateForm(previous => ({
                                                                ...previous,
                                                                doctorId: String(doctor.id),
                                                                slotId: ''
                                                            }));

                                                            setDoctorSearch(getDoctorName(doctor));
                                                            setShowDoctorResults(false);
                                                        }}
                                                    >
                                                        <span className="appointment-search-avatar doctor">
                                                            {getDoctorName(doctor).charAt(0).toUpperCase()}
                                                        </span>

                                                        <span className="appointment-search-option-info">
                                                            <strong>{getDoctorName(doctor)}</strong>
                                                            <small>
                                                                {doctor.specialtyName ||
                                                                    doctor.specialty?.name ||
                                                                    doctor.email ||
                                                                    'Chưa có thông tin chuyên khoa'}
                                                            </small>
                                                        </span>
                                                    </button>
                                                ))
                                            ) : (
                                                <div className="appointment-search-empty">
                                                    Không tìm thấy bác sĩ phù hợp.
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {createForm.doctorId && (
                                        <small className="appointment-search-selected">
                                        </small>
                                    )}

                                    {doctors.length === 0 && (
                                        <small>Chưa có dữ liệu bác sĩ.</small>
                                    )}
                                </div>

                                {/* Chọn ngày khám */}
                                <div className="appointment-form-group">
                                    <label htmlFor="createAppointmentDate">
                                        Ngày khám *
                                    </label>

                                    <input
                                        id="createAppointmentDate"
                                        type="date"
                                        name="date"
                                        min={getTodayLocal()}
                                        value={createForm.date}
                                        onChange={handleCreateFormChange}
                                        required
                                        disabled={createSaving}
                                    />
                                </div>

                                {/* Chọn khung giờ */}
                                <div className="appointment-form-group">
                                    <label htmlFor="createSlotId">
                                        Khung giờ còn trống *
                                    </label>

                                    <select
                                        id="createSlotId"
                                        name="slotId"
                                        value={createForm.slotId}
                                        onChange={handleCreateFormChange}
                                        required
                                        disabled={
                                            !createForm.doctorId ||
                                            !createForm.date ||
                                            createAvailableSlots.length === 0 ||
                                            createSaving
                                        }
                                    >
                                        <option value="">
                                            -- Chọn khung giờ --
                                        </option>

                                        {createAvailableSlots.map(slot => (
                                            <option
                                                key={slot.id}
                                                value={slot.id}
                                            >
                                                {formatTime(slot.startTime)}
                                                {' - '}
                                                {formatTime(slot.endTime)}
                                            </option>
                                        ))}
                                    </select>

                                    {createForm.doctorId &&
                                        createForm.date &&
                                        createAvailableSlots.length === 0 && (
                                            <small>
                                                Bác sĩ không có ca làm trong ngày này.
                                            </small>
                                        )}
                                </div>

                                {/* Lý do khám */}
                                <div className="appointment-form-group">
                                    <label htmlFor="createAppointmentReason">
                                        Lý do khám
                                    </label>

                                    <textarea
                                        id="createAppointmentReason"
                                        name="reason"
                                        rows="3"
                                        value={createForm.reason}
                                        onChange={handleCreateFormChange}
                                        placeholder="Nhập lý do khám (không bắt buộc)..."
                                        disabled={createSaving}
                                    />
                                </div>

                                {/* Thông báo lỗi */}
                                {createError && (
                                    <div className="appointment-message error">
                                        {createError}
                                    </div>
                                )}

                                {/* Nút thao tác */}
                                <div className="appointment-modal-actions">
                                    <button
                                        type="button"
                                        onClick={closeCreateModal}
                                        disabled={createSaving}
                                    >
                                        Đóng
                                    </button>

                                    <button
                                        type="submit"
                                        className="appointment-create-button"
                                        disabled={
                                            createSaving ||
                                            patients.length === 0 ||
                                            doctors.length === 0 ||
                                            createAvailableSlots.length === 0
                                        }
                                    >
                                        {createSaving
                                            ? 'Đang lưu...'
                                            : 'Tạo lịch khám'}
                                    </button>
                                </div>
                            </form>
                        )}

                        {createDataLoading && createError && (
                            <div className="appointment-message error">
                                {createError}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ============================
                MODAL CHI TIẾT LỊCH KHÁM
            ============================ */}

            {selectedAppointment && (
                <div
                    className="appointment-modal-overlay"
                    onClick={() => setSelectedAppointment(null)}
                >
                    <div
                        className="appointment-modal"
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="appointment-modal-header">
                            <div>
                                <h2>Chi tiết lịch khám</h2>
                                <p>
                                    Mã lịch: {
                                        selectedAppointment.bookingCode ||
                                        selectedAppointment.id
                                    }
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedAppointment(null)}
                                className="appointment-close"
                            >
                                ×
                            </button>
                        </div>

                        <div className="appointment-detail-list">
                            <div>
                                <span>Bệnh nhân</span>
                                <strong>
                                    {selectedAppointment.patientName || '--'}
                                </strong>
                            </div>

                            <div>
                                <span>Số điện thoại</span>
                                <strong>
                                    {selectedAppointment.patientPhone || '--'}
                                </strong>
                            </div>

                            <div>
                                <span>Bác sĩ</span>
                                <strong>
                                    {selectedAppointment.doctorName || '--'}
                                </strong>
                            </div>

                            <div>
                                <span>Chuyên khoa</span>
                                <strong>
                                    {selectedAppointment.specialtyName || '--'}
                                </strong>
                            </div>

                            <div>
                                <span>Ngày khám</span>
                                <strong>
                                    {formatDate(
                                        selectedAppointment.appointmentDate
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Thời gian</span>
                                <strong>
                                    {formatTime(selectedAppointment.startTime)}
                                    {' - '}
                                    {formatTime(selectedAppointment.endTime)}
                                </strong>
                            </div>

                            <div>
                                <span>Trạng thái</span>
                                <strong>
                                    {statusLabel(selectedAppointment.status)}
                                </strong>
                            </div>

                            <div className="appointment-reason">
                                <span>Lý do khám</span>
                                <p>
                                    {selectedAppointment.reason ||
                                        'Chưa có thông tin'}
                                </p>
                            </div>
                        </div>

                        <div className="appointment-modal-actions">

                            {/* Nút đổi lịch */}
                            {['pending', 'confirmed'].includes(
                                String(
                                    selectedAppointment.status || ''
                                ).toLowerCase()
                            ) && (
                                    <button
                                        type="button"
                                        className="appointment-reschedule-button"
                                        onClick={() =>
                                            openRescheduleModal(selectedAppointment)
                                        }
                                        disabled={cancellingId !== null}
                                    >
                                        Đổi lịch khám
                                    </button>
                                )}

                            {/* Nút hủy lịch */}
                            {['pending', 'confirmed'].includes(
                                String(
                                    selectedAppointment.status || ''
                                ).toLowerCase()
                            ) && (
                                    <button
                                        type="button"
                                        className="appointment-cancel-button"
                                        onClick={() =>
                                            handleCancelAppointment(
                                                selectedAppointment
                                            )
                                        }
                                        disabled={cancellingId !== null}
                                    >
                                        {cancellingId === selectedAppointment.id
                                            ? 'Đang hủy...'
                                            : 'Hủy lịch khám'}
                                    </button>
                                )}

                            <button
                                type="button"
                                onClick={() => setSelectedAppointment(null)}
                                disabled={cancellingId !== null}
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ============================
                MODAL ĐỔI LỊCH KHÁM
            ============================ */}

            {rescheduleAppointment && (
                <div
                    className="appointment-modal-overlay"
                    onClick={closeRescheduleModal}
                >
                    <div
                        className="appointment-modal"
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="appointment-modal-header">
                            <div>
                                <h2>Đổi lịch khám</h2>

                                <p>
                                    Mã lịch: {
                                        rescheduleAppointment.bookingCode
                                    }
                                </p>
                            </div>

                            <button
                                type="button"
                                className="appointment-close"
                                onClick={closeRescheduleModal}
                                disabled={rescheduleSaving}
                            >
                                ×
                            </button>
                        </div>

                        <div className="appointment-detail-list">
                            <div>
                                <span>Bệnh nhân</span>
                                <strong>
                                    {rescheduleAppointment.patientName || '--'}
                                </strong>
                            </div>

                            <div>
                                <span>Bác sĩ</span>
                                <strong>
                                    {rescheduleAppointment.doctorName || '--'}
                                </strong>
                            </div>

                            <div>
                                <span>Lịch hiện tại</span>
                                <strong>
                                    {formatDate(
                                        rescheduleAppointment.appointmentDate
                                    )}
                                    {' - '}
                                    {formatTime(rescheduleAppointment.startTime)}
                                    {' đến '}
                                    {formatTime(rescheduleAppointment.endTime)}
                                </strong>
                            </div>
                        </div>

                        <form
                            className="appointment-reschedule-form"
                            onSubmit={handleReschedule}
                        >
                            <label htmlFor="newAppointmentSlot">
                                Chọn khung giờ mới
                            </label>

                            {slotsLoading ? (
                                <p>Đang tải danh sách khung giờ...</p>
                            ) : (
                                <select
                                    id="newAppointmentSlot"
                                    value={selectedSlotId}
                                    onChange={event =>
                                        setSelectedSlotId(event.target.value)
                                    }
                                    disabled={
                                        availableSlots.length === 0 ||
                                        rescheduleSaving
                                    }
                                >
                                    <option value="">
                                        -- Chọn ngày và giờ khám --
                                    </option>

                                    {availableSlots.map(slot => (
                                        <option
                                            key={slot.slotId}
                                            value={slot.slotId}
                                        >
                                            {formatDate(slot.appointmentDate)}
                                            {' | '}
                                            {formatTime(slot.startTime)}
                                            {' - '}
                                            {formatTime(slot.endTime)}
                                        </option>
                                    ))}
                                </select>
                            )}

                            {!slotsLoading &&
                                availableSlots.length === 0 && (
                                    <p>
                                        Không có khung giờ trống trong tương lai
                                        của bác sĩ này.
                                    </p>
                                )}

                            {rescheduleError && (
                                <div className="appointment-message error">
                                    {rescheduleError}
                                </div>
                            )}

                            <div className="appointment-modal-actions">
                                <button
                                    type="button"
                                    onClick={closeRescheduleModal}
                                    disabled={rescheduleSaving}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="appointment-reschedule-button"
                                    disabled={
                                        slotsLoading ||
                                        availableSlots.length === 0 ||
                                        !selectedSlotId ||
                                        rescheduleSaving
                                    }
                                >
                                    {rescheduleSaving
                                        ? 'Đang xử lý...'
                                        : 'Xác nhận đổi lịch'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}