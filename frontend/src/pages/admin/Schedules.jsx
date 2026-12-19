import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './Schedules.css';

const WEEK_DAYS = [
    { value: 'MONDAY', label: 'Thứ 2' },
    { value: 'TUESDAY', label: 'Thứ 3' },
    { value: 'WEDNESDAY', label: 'Thứ 4' },
    { value: 'THURSDAY', label: 'Thứ 5' },
    { value: 'FRIDAY', label: 'Thứ 6' },
    { value: 'SATURDAY', label: 'Thứ 7' },
    { value: 'SUNDAY', label: 'Chủ nhật' }
];

const SHIFT_OPTIONS = [
    { value: 'morning', label: 'Buổi sáng' },
    { value: 'afternoon', label: 'Buổi chiều' }
];

const SLOT_DURATION_MINUTES = 30;

// Lấy ngày hiện tại theo giờ máy
function getToday() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

// Ngày mặc định kết thúc sau 30 ngày
function getDefaultEndDate() {
    const date = new Date();
    date.setDate(date.getDate() + 30);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function createEmptyRule() {
    return {
        dayOfWeek: 'MONDAY',
        shift: 'morning',
        startTime: '08:00',
        endTime: '12:00'
    };
}

function createEmptyForm() {
    return {
        doctorId: '',
        startDate: getToday(),
        endDate: getDefaultEndDate(),
        weeklyRules: [createEmptyRule()]
    };
}

function formatDate(value) {
    if (!value) return '--';

    const parts = String(value).split('-');

    return parts.length === 3
        ? `${parts[2]}/${parts[1]}/${parts[0]}`
        : value;
}

function shiftLabel(value) {
    return String(value || '').toLowerCase() === 'morning'
        ? 'Buổi sáng'
        : 'Buổi chiều';
}

function statusLabel(value) {
    switch (String(value || '').toLowerCase()) {
        case 'available':
            return 'Còn trống';
        case 'held':
            return 'Đang giữ chỗ';
        case 'booked':
            return 'Đã đặt';
        case 'unavailable':
            return 'Đã khóa';
        default:
            return value || 'Chưa xác định';
    }
}

function weekdayLabel(value) {
    const day = WEEK_DAYS.find(item => item.value === value);
    return day ? day.label : value;
}

function getWeekday(dateValue) {
    if (!dateValue) return '--';

    const [year, month, day] = dateValue.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const dayIndex = date.getDay();

    if (dayIndex === 0) return 'Chủ nhật';

    return `Thứ ${dayIndex + 1}`;
}

export default function Schedules() {
    const [schedules, setSchedules] = useState([]);
    const [doctors, setDoctors] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingScheduleId, setDeletingScheduleId] = useState(null);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [selectedDoctorId, setSelectedDoctorId] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [shiftFilter, setShiftFilter] = useState('all');
    // Phân trang lịch làm việc
    const [currentPage, setCurrentPage] = useState(1);
    const PAGE_SIZE = 5;

    // Phân trang danh sách bác sĩ: 12 bác sĩ mỗi trang
    const [doctorCurrentPage, setDoctorCurrentPage] = useState(1);
    const DOCTOR_PAGE_SIZE = 12;

    const [selectedSlotIds, setSelectedSlotIds] = useState([]);
    const [updatingSlots, setUpdatingSlots] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(createEmptyForm);
    const [doctorSearch, setDoctorSearch] = useState('');
    const [showDoctorSuggestions, setShowDoctorSuggestions] = useState(false);
    // Trạng thái sửa lịch làm việc
    const [editingSchedule, setEditingSchedule] = useState(null);

    const [editForm, setEditForm] = useState({
        shift: 'morning',
        startTime: '08:00',
        endTime: '12:00'
    });

    // Tải danh sách lịch và bác sĩ
    async function loadData() {
        setLoading(true);
        setError('');

        try {
            const [scheduleResult, doctorResult] = await Promise.all([
                apiRequest('/api/admin/schedules'),
                apiRequest('/api/admin/doctors')
            ]);

            setSchedules(
                Array.isArray(scheduleResult)
                    ? scheduleResult
                    : Array.isArray(scheduleResult?.content)
                        ? scheduleResult.content
                        : []
            );

            setDoctors(
                Array.isArray(doctorResult)
                    ? doctorResult
                    : Array.isArray(doctorResult?.content)
                        ? doctorResult.content
                        : []
            );

        } catch (err) {
            setError(
                err.message || 'Không thể tải dữ liệu lịch làm việc.'
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);


    // Lọc và sắp xếp lịch làm việc theo ngày hiện tại
    const filteredSchedules = useMemo(() => {

        const today = getToday();

        const shiftOrder = {
            morning: 1,
            afternoon: 2
        };

        return schedules
            .filter((item) => {

                const matchesDoctor =
                    !selectedDoctorId ||
                    String(item.doctorId) === String(selectedDoctorId);

                const matchesDate =
                    !dateFilter ||
                    item.date === dateFilter;

                const matchesShift =
                    shiftFilter === 'all' ||
                    item.shift === shiftFilter;

                return (
                    matchesDoctor &&
                    matchesDate &&
                    matchesShift
                );
            })
            .sort((a, b) => {

                const dateA = String(a.date || '');
                const dateB = String(b.date || '');

                const aIsPast = dateA < today;
                const bIsPast = dateB < today;

                // Ưu tiên hôm nay và các ngày tương lai
                if (aIsPast !== bIsPast) {
                    return aIsPast ? 1 : -1;
                }

                // Ngày tương lai: gần nhất trước
                if (!aIsPast) {
                    const dateCompare = dateA.localeCompare(dateB);

                    if (dateCompare !== 0) {
                        return dateCompare;
                    }
                }

                // Ngày quá khứ: gần nhất trước
                else {
                    const dateCompare = dateB.localeCompare(dateA);

                    if (dateCompare !== 0) {
                        return dateCompare;
                    }
                }

                // Cùng ngày: buổi sáng trước buổi chiều
                const shiftA = shiftOrder[
                    String(a.shift || '').toLowerCase()
                ] || 99;

                const shiftB = shiftOrder[
                    String(b.shift || '').toLowerCase()
                ] || 99;

                return shiftA - shiftB;
            });

    }, [schedules, selectedDoctorId, dateFilter, shiftFilter]);


    // Lấy thông tin bác sĩ đang được chọn
    const selectedDoctor = doctors.find(
        doctor => String(doctor.id) === String(selectedDoctorId)
    );
    // Phân trang bác sĩ
    const totalDoctorPages = Math.ceil(
        doctors.length / DOCTOR_PAGE_SIZE
    );

    const paginatedDoctors = doctors.slice(
        (doctorCurrentPage - 1) * DOCTOR_PAGE_SIZE,
        doctorCurrentPage * DOCTOR_PAGE_SIZE
    );

    // Đưa về trang hợp lệ khi số lượng bác sĩ thay đổi
    useEffect(() => {
        if (totalDoctorPages === 0) {
            setDoctorCurrentPage(1);
        } else if (doctorCurrentPage > totalDoctorPages) {
            setDoctorCurrentPage(totalDoctorPages);
        }
    }, [totalDoctorPages, doctorCurrentPage]);
    const totalPages = Math.ceil(
        filteredSchedules.length / PAGE_SIZE
    );
    const paginatedSchedules = filteredSchedules.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );
    useEffect(() => {
        setCurrentPage(1);
    }, [selectedDoctorId, dateFilter, shiftFilter]);
    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [totalPages, currentPage]);

    const filteredDoctorOptions = doctors.filter(doctor => {
        const keyword = doctorSearch.trim().toLowerCase();

        if (!keyword) return true;

        const name = String(doctor.name || '').toLowerCase();
        const email = String(doctor.email || '').toLowerCase();

        const specialty = String(
            doctor.specialtyName ||
            doctor.specialty?.name ||
            ''
        ).toLowerCase();

        return (
            name.includes(keyword) ||
            email.includes(keyword) ||
            specialty.includes(keyword)
        );
    });

    const formSelectedDoctor = doctors.find(
        doctor => String(doctor.id) === String(form.doctorId)
    );

    function handleSelectDoctor(doctor) {
        setForm(previous => ({
            ...previous,
            doctorId: String(doctor.id)
        }));

        setDoctorSearch('');
        setShowDoctorSuggestions(false);
    }

    function handleClearDoctor() {
        setForm(previous => ({
            ...previous,
            doctorId: ''
        }));

        setDoctorSearch('');
        setShowDoctorSuggestions(true);
    }

    // Mở form đăng ký lịch tuần
    function openForm() {
        setForm(createEmptyForm());
        setError('');
        setSuccess('');
        setShowForm(true);
        setDoctorSearch('');
        setShowDoctorSuggestions(false);
    }

    // Đóng form
    function closeForm() {
        setShowForm(false);
        setForm(createEmptyForm());
        setDoctorSearch('');
        setShowDoctorSuggestions(false);
    }

    // Cập nhật thông tin chung
    function handleFormChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Thêm một ca làm việc trong tuần
    function addRule() {
        setForm(previous => ({
            ...previous,
            weeklyRules: [
                ...previous.weeklyRules,
                {
                    dayOfWeek: 'TUESDAY',
                    shift: 'morning',
                    startTime: '08:00',
                    endTime: '12:00'
                }
            ]
        }));
    }

    // Xóa ca làm việc
    function removeRule(index) {
        setForm(previous => ({
            ...previous,
            weeklyRules: previous.weeklyRules.filter(
                (_, ruleIndex) => ruleIndex !== index
            )
        }));
    }

    // Cập nhật thông tin một ca
    function updateRule(index, field, value) {
        setForm(previous => ({
            ...previous,
            weeklyRules: previous.weeklyRules.map((rule, ruleIndex) =>
                ruleIndex === index
                    ? {
                        ...rule,
                        [field]: value
                    }
                    : rule
            )
        }));
    }

    // Mở form sửa lịch làm việc
    function openEditSchedule(schedule) {
        const slots = [...(schedule.slots || [])].sort((a, b) =>
            String(a.startTime).localeCompare(String(b.startTime))
        );

        if (slots.length === 0) {
            setError('Lịch làm việc này chưa có khung giờ để chỉnh sửa.');
            return;
        }

        setEditingSchedule(schedule);

        setEditForm({
            shift: schedule.shift || 'morning',
            startTime: String(slots[0].startTime).slice(0, 5),
            endTime: String(slots[slots.length - 1].endTime).slice(0, 5)
        });

        setError('');
        setSuccess('');
    }

    // Đóng form sửa
    function closeEditForm() {
        setEditingSchedule(null);
        setEditForm({
            shift: 'morning',
            startTime: '08:00',
            endTime: '12:00'
        });
    }

    // Cập nhật dữ liệu form sửa
    function handleEditChange(event) {
        const { name, value } = event.target;

        setEditForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Lưu lịch làm việc sau khi chỉnh sửa
    async function handleUpdateSchedule(event) {
        event.preventDefault();

        setError('');
        setSuccess('');

        const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

        if (
            !timeRegex.test(editForm.startTime) ||
            !timeRegex.test(editForm.endTime)
        ) {
            setError('Giờ phải đúng định dạng 24 giờ HH:mm.');
            return;
        }

        const [startHour, startMinute] = editForm.startTime
            .split(':')
            .map(Number);

        const [endHour, endMinute] = editForm.endTime
            .split(':')
            .map(Number);

        const startMinutes = startHour * 60 + startMinute;
        const endMinutes = endHour * 60 + endMinute;

        if (endMinutes <= startMinutes) {
            setError('Giờ kết thúc phải sau giờ bắt đầu.');
            return;
        }

        if (
            (endMinutes - startMinutes) % SLOT_DURATION_MINUTES !== 0
        ) {
            setError('Khoảng thời gian làm việc phải chia hết cho 30 phút.');
            return;
        }

        setSaving(true);

        try {
            await apiRequest(
                `/api/admin/schedules/${editingSchedule.id}`,
                {
                    method: 'PUT',
                    body: JSON.stringify({
                        shift: editForm.shift,
                        startTime: editForm.startTime,
                        endTime: editForm.endTime
                    })
                }
            );

            closeEditForm();

            setSuccess('Cập nhật lịch làm việc thành công.');

            await loadData();

        } catch (err) {
            setError(
                err.message || 'Không thể cập nhật lịch làm việc.'
            );
        } finally {
            setSaving(false);
        }
    }

    // Xóa lịch làm việc
    async function handleDeleteSchedule(schedule) {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa lịch làm việc ngày ${formatDate(schedule.date)} của ${schedule.doctorName || 'bác sĩ'}?\n\nLịch đã có khung giờ được sử dụng sẽ không thể xóa.`
        );

        if (!confirmed) {
            return;
        }

        setError('');
        setSuccess('');
        setDeletingScheduleId(schedule.id);

        try {
            await apiRequest(`/api/admin/schedules/${schedule.id}`, {
                method: 'DELETE'
            });

            setSuccess('Xóa lịch làm việc thành công.');

            await loadData();

        } catch (err) {
            setError(err.message || 'Không thể xóa lịch làm việc.');
        } finally {
            setDeletingScheduleId(null);
        }
    }

    // Kiểm tra dữ liệu trước khi gửi
    function validateForm() {
        const today = getToday();
        const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

        if (!form.doctorId) {
            return 'Vui lòng chọn bác sĩ.';
        }

        if (!form.startDate || !form.endDate) {
            return 'Vui lòng chọn ngày bắt đầu và ngày kết thúc.';
        }

        if (form.startDate < today) {
            return 'Ngày bắt đầu không được nằm trong quá khứ.';
        }

        if (form.endDate < form.startDate) {
            return 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.';
        }

        if (!form.weeklyRules || form.weeklyRules.length === 0) {
            return 'Vui lòng thêm ít nhất một ca làm việc.';
        }

        const registeredRules = new Set();

        // Kiểm tra từng ca làm việc
        for (const rule of form.weeklyRules) {

            if (
                !rule.dayOfWeek ||
                !rule.shift ||
                !rule.startTime ||
                !rule.endTime
            ) {
                return 'Vui lòng nhập đầy đủ thông tin các ca làm việc.';
            }

            // Kiểm tra định dạng giờ 24 tiếng HH:mm
            if (
                !timeRegex.test(rule.startTime) ||
                !timeRegex.test(rule.endTime)
            ) {
                return 'Giờ phải đúng định dạng 24 giờ HH:mm, ví dụ 08:00 hoặc 14:30.';
            }

            // Không cho đăng ký trùng cùng thứ và cùng ca
            const ruleKey = `${rule.dayOfWeek}-${rule.shift}`;

            if (registeredRules.has(ruleKey)) {
                return `${weekdayLabel(rule.dayOfWeek)} đã được khai báo ${shiftLabel(rule.shift)}.`;
            }

            registeredRules.add(ruleKey);

            const [startHour, startMinute] = rule.startTime
                .split(':')
                .map(Number);

            const [endHour, endMinute] = rule.endTime
                .split(':')
                .map(Number);

            const startMinutes = startHour * 60 + startMinute;
            const endMinutes = endHour * 60 + endMinute;

            if (endMinutes <= startMinutes) {
                return 'Giờ kết thúc phải sau giờ bắt đầu.';
            }

            // Thời lượng mỗi lượt cố định 30 phút
            if (
                (endMinutes - startMinutes) % SLOT_DURATION_MINUTES !== 0
            ) {
                return 'Thời gian ca làm việc phải chia hết cho 30 phút.';
            }
        }

        // Kiểm tra các ca cùng thứ có bị chồng lấn giờ không
        for (let i = 0; i < form.weeklyRules.length; i++) {
            for (let j = i + 1; j < form.weeklyRules.length; j++) {

                const first = form.weeklyRules[i];
                const second = form.weeklyRules[j];

                if (first.dayOfWeek !== second.dayOfWeek) {
                    continue;
                }

                const overlap =
                    first.startTime < second.endTime &&
                    second.startTime < first.endTime;

                if (overlap) {
                    return `${weekdayLabel(first.dayOfWeek)} có các ca bị chồng lấn giờ.`;
                }
            }
        }

        return '';
    }
    // Chọn hoặc bỏ chọn một khung giờ
    function toggleSlotSelection(slot) {
        const status = String(slot.status || '').toLowerCase();

        // Chỉ cho chọn khung giờ còn trống hoặc đã bị khóa
        if (!['available', 'unavailable'].includes(status)) {
            return;
        }

        setSelectedSlotIds(previous => {
            const slotId = Number(slot.id);

            return previous.includes(slotId)
                ? previous.filter(id => id !== slotId)
                : [...previous, slotId];
        });
    }

    // Khóa hoặc mở khóa các khung giờ đã chọn
    async function updateSelectedSlots(action) {
        if (selectedSlotIds.length === 0) {
            setError('Vui lòng chọn ít nhất một khung giờ.');
            return;
        }

        const isBlock = action === 'block';

        const confirmed = window.confirm(
            isBlock
                ? `Bạn có chắc chắn muốn khóa ${selectedSlotIds.length} khung giờ đã chọn?`
                : `Bạn có chắc chắn muốn mở khóa ${selectedSlotIds.length} khung giờ đã chọn?`
        );

        if (!confirmed) return;

        setError('');
        setSuccess('');
        setUpdatingSlots(true);

        try {
            await apiRequest(
                isBlock
                    ? '/api/admin/schedules/slots/block'
                    : '/api/admin/schedules/slots/unblock',
                {
                    method: 'PATCH',
                    body: JSON.stringify(selectedSlotIds)
                }
            );

            setSelectedSlotIds([]);

            setSuccess(
                isBlock
                    ? 'Khóa các khung giờ thành công.'
                    : 'Mở khóa các khung giờ thành công.'
            );

            await loadData();

        } catch (err) {
            setError(
                err.message ||
                (isBlock
                    ? 'Không thể khóa khung giờ.'
                    : 'Không thể mở khóa khung giờ.')
            );
        } finally {
            setUpdatingSlots(false);
        }
    }

    // Gửi đăng ký lịch làm việc cố định theo tuần
    async function handleSubmit(event) {
        event.preventDefault();

        setError('');
        setSuccess('');

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        const payload = {
            doctorId: Number(form.doctorId),
            startDate: form.startDate,
            endDate: form.endDate,
            weeklyRules: form.weeklyRules.map(rule => ({
                dayOfWeek: rule.dayOfWeek,
                shift: rule.shift,
                startTime: rule.startTime,
                endTime: rule.endTime
            }))
        };

        setSaving(true);

        try {
            const result = await apiRequest(
                '/api/admin/schedules/weekly',
                {
                    method: 'POST',
                    body: JSON.stringify(payload)
                }
            );

            const createdCount = Array.isArray(result)
                ? result.length
                : 0;

            setShowForm(false);
            setForm(createEmptyForm());

            setSuccess(
                `Đăng ký lịch làm việc thành công. Đã tạo ${createdCount} ngày làm việc.`
            );

            await loadData();

        } catch (err) {
            setError(
                err.message || 'Không thể đăng ký lịch làm việc.'
            );
        } finally {
            setSaving(false);
        }
    }

    // Tổng số khung giờ
    const totalSlots = schedules.reduce(
        (total, item) => total + (item.slots?.length || 0),
        0
    );

    // Tổng khung giờ còn trống
    const availableSlots = schedules.reduce(
        (total, item) =>
            total + (item.slots || []).filter(
                slot => String(slot.status || '').toLowerCase() === 'available'
            ).length,
        0
    );

    return (
        <div className="schedules-page">

            {/* Tiêu đề */}
            <div className="schedules-heading">
                <div>
                    <h1>Quản lý lịch làm việc</h1>
                    <p>
                        Đăng ký và quản lý lịch làm việc cố định hằng tuần
                        của bác sĩ
                    </p>
                </div>

                <button
                    type="button"
                    className="schedule-add-button"
                    onClick={openForm}
                >
                    + Đăng ký lịch tuần
                </button>
            </div>

            {/* Thông báo */}
            {error && (
                <div className="schedule-message error">
                    {error}
                </div>
            )}

            {success && (
                <div className="schedule-message success">
                    {success}
                </div>
            )}

            {/* Thống kê */}
            <div className="schedule-summary">
                <div>
                    <span>Tổng lịch làm việc</span>
                    <strong>{schedules.length}</strong>
                </div>

                <div>
                    <span>Tổng khung giờ</span>
                    <strong>{totalSlots}</strong>
                </div>

                <div>
                    <span>Khung giờ còn trống</span>
                    <strong>{availableSlots}</strong>
                </div>
            </div>

            {/* Danh sách tất cả bác sĩ */}
            <div className="schedule-doctors-section">

                <div className="schedule-doctors-heading">
                    <div>
                        <h2>Danh sách bác sĩ</h2>
                        <p>
                            Chọn bác sĩ để xem lịch làm việc đã đăng ký
                        </p>
                    </div>

                    {selectedDoctor && (
                        <button
                            type="button"
                            className="schedule-back-button"
                            onClick={() => {
                                setSelectedDoctorId('');
                                setDateFilter('');
                                setShiftFilter('all');
                            }}
                        >
                            ← Tất cả bác sĩ
                        </button>
                    )}
                </div>

                {loading && doctors.length === 0 ? (
                    <div className="schedule-empty">
                        Đang tải danh sách bác sĩ...
                    </div>
                ) : doctors.length === 0 ? (
                    <div className="schedule-empty">
                        Chưa có bác sĩ trong hệ thống.
                    </div>
                ) : (
                    <div className="schedule-doctor-grid">

                        {paginatedDoctors.map((doctor) => {
                            const doctorSchedules = schedules.filter(
                                item => String(item.doctorId) === String(doctor.id)
                            );

                            const doctorSlots = doctorSchedules.reduce(
                                (total, item) => total + (item.slots?.length || 0),
                                0
                            );

                            const isSelected =
                                String(selectedDoctorId) === String(doctor.id);

                            return (
                                <button
                                    type="button"
                                    key={doctor.id}
                                    className={`schedule-doctor-card ${isSelected ? 'active' : ''}`}
                                    onClick={() => {
                                        setSelectedDoctorId(String(doctor.id));
                                        setDateFilter('');
                                        setShiftFilter('all');
                                    }}
                                >
                                    <div className="schedule-doctor-avatar">
                                        {String(doctor.name || doctor.email || 'B')
                                            .trim()
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div className="schedule-doctor-info">
                                        <strong>
                                            {doctor.name || doctor.email}
                                        </strong>

                                        <span>
                                            {doctor.specialtyName ||
                                                doctor.specialty?.name ||
                                                'Chưa có chuyên khoa'}
                                        </span>
                                    </div>

                                    <div className="schedule-doctor-statistics">
                                        <span>
                                            {doctorSchedules.length} ngày làm việc
                                        </span>

                                        <span>
                                            {doctorSlots} khung giờ
                                        </span>
                                    </div>

                                    <div className="schedule-doctor-action">
                                        {isSelected ? 'Đang xem' : 'Xem lịch →'}
                                    </div>
                                </button>
                            );
                        })}

                    </div>
                )}
                {/* Phân trang danh sách bác sĩ */}
                {doctors.length > 0 && (
                    <div className="schedule-pagination">
                        <span>
                            Hiển thị {
                                (doctorCurrentPage - 1) * DOCTOR_PAGE_SIZE + 1
                            } - {
                                Math.min(
                                    doctorCurrentPage * DOCTOR_PAGE_SIZE,
                                    doctors.length
                                )
                            } / {doctors.length} bác sĩ
                        </span>

                        <div className="schedule-pagination-buttons">
                            <button
                                type="button"
                                disabled={doctorCurrentPage === 1}
                                onClick={() =>
                                    setDoctorCurrentPage(prev => prev - 1)
                                }
                            >
                                ← Trước
                            </button>

                            {Array.from(
                                { length: totalDoctorPages },
                                (_, index) => index + 1
                            ).map(page => (
                                <button
                                    type="button"
                                    key={page}
                                    className={
                                        doctorCurrentPage === page
                                            ? 'active'
                                            : ''
                                    }
                                    onClick={() =>
                                        setDoctorCurrentPage(page)
                                    }
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                type="button"
                                disabled={
                                    doctorCurrentPage === totalDoctorPages
                                }
                                onClick={() =>
                                    setDoctorCurrentPage(prev => prev + 1)
                                }
                            >
                                Sau →
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Lịch làm việc của bác sĩ được chọn */}
            {selectedDoctor && (
                <div className="schedule-selected-section">

                    <div className="schedule-selected-heading">
                        <div>
                            <h2>
                                Lịch làm việc của {selectedDoctor.name || selectedDoctor.email}
                            </h2>

                            <p>
                                {selectedDoctor.specialtyName ||
                                    selectedDoctor.specialty?.name ||
                                    'Chưa có chuyên khoa'}
                            </p>
                        </div>
                    </div>

                    {/* Bộ lọc ngày và ca */}
                    <div className="schedule-filters">

                        <input
                            type="date"
                            value={dateFilter}
                            onChange={(event) => setDateFilter(event.target.value)}
                        />

                        <select
                            value={shiftFilter}
                            onChange={(event) => setShiftFilter(event.target.value)}
                        >
                            <option value="all">Tất cả ca</option>
                            <option value="morning">Buổi sáng</option>
                            <option value="afternoon">Buổi chiều</option>
                        </select>

                    </div>

                    {/* Công cụ khóa và mở khóa khung giờ */}
                    <div className="slot-management-toolbar">
                        <div className="slot-selection-info">
                            Đã chọn <strong>{selectedSlotIds.length}</strong> khung giờ
                        </div>

                        <div className="slot-management-actions">
                            <button
                                type="button"
                                className="slot-block-button"
                                onClick={() => updateSelectedSlots('block')}
                                disabled={selectedSlotIds.length === 0 || updatingSlots}
                            >
                                {updatingSlots ? 'Đang xử lý...' : '🔒 Khóa khung giờ'}
                            </button>

                            <button
                                type="button"
                                className="slot-unblock-button"
                                onClick={() => updateSelectedSlots('unblock')}
                                disabled={selectedSlotIds.length === 0 || updatingSlots}
                            >
                                {updatingSlots ? 'Đang xử lý...' : '🔓 Mở khóa'}
                            </button>

                            <button
                                type="button"
                                className="slot-clear-button"
                                onClick={() => setSelectedSlotIds([])}
                                disabled={selectedSlotIds.length === 0 || updatingSlots}
                            >
                                Bỏ chọn
                            </button>
                        </div>
                    </div>

                    {/* Danh sách lịch của bác sĩ */}
                    {loading ? (
                        <div className="schedule-empty">
                            Đang tải lịch làm việc...
                        </div>
                    ) : filteredSchedules.length === 0 ? (
                        <div className="schedule-empty">
                            Bác sĩ này chưa có lịch làm việc phù hợp.
                        </div>
                    ) : (
                        <>
                            <div className="schedule-list">
                                {paginatedSchedules.map((item) => (
                                    <div className="schedule-card" key={item.id}>

                                        {/* Phần tiêu đề lịch */}
                                        <div className="schedule-card-top">

                                            <div className="schedule-calendar-icon">
                                                ▤
                                            </div>

                                            <div className="schedule-card-info">
                                                <strong>
                                                    {getWeekday(item.date)}, {formatDate(item.date)}
                                                </strong>

                                                <span className="schedule-shift">
                                                    {shiftLabel(item.shift)}
                                                </span>

                                                <small>
                                                    {item.slots?.length || 0} khung giờ
                                                </small>
                                            </div>

                                        </div>

                                        {/* Các khung giờ nằm ngang */}
                                        <div className="schedule-slots">

                                            {[...(item.slots || [])]
                                                .sort((a, b) =>
                                                    String(a.startTime).localeCompare(
                                                        String(b.startTime)
                                                    )
                                                )
                                                .map((slot) => {
                                                    const slotStatus = String(slot.status || '').toLowerCase();

                                                    const canSelect = ['available', 'unavailable'].includes(slotStatus);

                                                    const isChecked = selectedSlotIds.includes(Number(slot.id));

                                                    return (
                                                        <div
                                                            key={slot.id}
                                                            className={`schedule-slot ${slotStatus} ${isChecked ? 'selected' : ''
                                                                }`}
                                                        >
                                                            <strong>
                                                                {String(slot.startTime).slice(0, 5)}
                                                                {' - '}
                                                                {String(slot.endTime).slice(0, 5)}
                                                            </strong>

                                                            <span className="slot-status">
                                                                {statusLabel(slot.status)}
                                                            </span>

                                                            {canSelect && (
                                                                <label className="slot-select-label">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={isChecked}
                                                                        onChange={() => toggleSlotSelection(slot)}
                                                                        disabled={updatingSlots}
                                                                    />
                                                                    <span>Chọn khung giờ</span>
                                                                </label>
                                                            )}
                                                        </div>
                                                    );
                                                })}

                                        </div>

                                        {/* Nút sửa và xóa */}
                                        <div className="schedule-card-footer">

                                            <button
                                                type="button"
                                                className="schedule-edit-button"
                                                onClick={() => openEditSchedule(item)}
                                            >
                                                Sửa
                                            </button>

                                            <button
                                                type="button"
                                                className="schedule-delete-button"
                                                onClick={() => handleDeleteSchedule(item)}
                                                disabled={deletingScheduleId !== null}
                                            >
                                                {deletingScheduleId === item.id
                                                    ? 'Đang xóa...'
                                                    : 'Xóa'}
                                            </button>

                                        </div>

                                    </div>
                                ))}
                            </div>

                            {/* Phân trang */}
                            <div className="schedule-pagination">

                                <span>
                                    Hiển thị {
                                        (currentPage - 1) * PAGE_SIZE + 1
                                    } - {
                                        Math.min(
                                            currentPage * PAGE_SIZE,
                                            filteredSchedules.length
                                        )
                                    } / {filteredSchedules.length} lịch
                                </span>

                                <div className="schedule-pagination-buttons">

                                    <button
                                        type="button"
                                        disabled={currentPage === 1}
                                        onClick={() => setCurrentPage(prev => prev - 1)}
                                    >
                                        ← Trước
                                    </button>

                                    {Array.from(
                                        { length: totalPages },
                                        (_, index) => index + 1
                                    ).map(page => (
                                        <button
                                            type="button"
                                            key={page}
                                            className={
                                                currentPage === page ? 'active' : ''
                                            }
                                            onClick={() => setCurrentPage(page)}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                    <button
                                        type="button"
                                        disabled={currentPage === totalPages}
                                        onClick={() => setCurrentPage(prev => prev + 1)}
                                    >
                                        Sau →
                                    </button>

                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}

            {!selectedDoctor && (
                <div className="schedule-select-hint">
                    Hãy chọn một bác sĩ ở phía trên để xem các ngày và khung giờ làm việc.
                </div>
            )}

            {/* Modal đăng ký lịch cố định theo tuần */}
            {showForm && (
                <div className="schedule-modal-overlay">
                    <div className="schedule-modal schedule-weekly-modal">

                        <div className="schedule-modal-header">
                            <div>
                                <h2>Đăng ký lịch làm việc cố định</h2>
                                <p>
                                    Lịch sẽ được tự động tạo theo các thứ
                                    đã chọn trong khoảng thời gian áp dụng.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="schedule-close"
                                onClick={closeForm}
                                disabled={saving}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>

                            {/* Chọn bác sĩ */}
                            <div className="schedule-form-group">
                                {/* Chọn bác sĩ bằng tìm kiếm */}
                                <div className="schedule-form-group doctor-search-group">
                                    <label>Bác sĩ *</label>

                                    {formSelectedDoctor ? (
                                        <div className="doctor-selected-box">
                                            <div className="doctor-selected-avatar">
                                                {String(
                                                    formSelectedDoctor.name ||
                                                    formSelectedDoctor.email ||
                                                    'B'
                                                ).charAt(0).toUpperCase()}
                                            </div>

                                            <div className="doctor-selected-info">
                                                <strong>
                                                    {formSelectedDoctor.name ||
                                                        formSelectedDoctor.email}
                                                </strong>

                                                <span>
                                                    {formSelectedDoctor.email}
                                                </span>

                                                <small>
                                                    {formSelectedDoctor.specialtyName ||
                                                        formSelectedDoctor.specialty?.name ||
                                                        'Chưa có chuyên khoa'}
                                                </small>
                                            </div>

                                            <button
                                                type="button"
                                                className="doctor-change-button"
                                                onClick={handleClearDoctor}
                                            >
                                                Đổi
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="doctor-search-input-wrapper">
                                                <span className="doctor-search-icon">
                                                    <i className="fa fa-search"></i>
                                                </span>

                                                <input
                                                    type="text"
                                                    placeholder="Nhập tên hoặc email bác sĩ..."
                                                    value={doctorSearch}
                                                    onChange={event => {
                                                        setDoctorSearch(event.target.value);
                                                        setShowDoctorSuggestions(true);
                                                    }}
                                                    onFocus={() =>
                                                        setShowDoctorSuggestions(true)
                                                    }
                                                    autoComplete="off"
                                                />
                                            </div>

                                            {showDoctorSuggestions && (
                                                <div className="doctor-search-results">
                                                    {filteredDoctorOptions.length > 0 ? (
                                                        filteredDoctorOptions.map(doctor => (
                                                            <button
                                                                type="button"
                                                                key={doctor.id}
                                                                className="doctor-search-option"
                                                                onMouseDown={event =>
                                                                    event.preventDefault()
                                                                }
                                                                onClick={() =>
                                                                    handleSelectDoctor(doctor)
                                                                }
                                                            >
                                                                <div className="doctor-option-avatar">
                                                                    {String(
                                                                        doctor.name ||
                                                                        doctor.email ||
                                                                        'B'
                                                                    ).charAt(0).toUpperCase()}
                                                                </div>

                                                                <div className="doctor-option-info">
                                                                    <strong>
                                                                        {doctor.name || doctor.email}
                                                                    </strong>

                                                                    <span>{doctor.email}</span>

                                                                    <small>
                                                                        {doctor.specialtyName ||
                                                                            doctor.specialty?.name ||
                                                                            'Chưa có chuyên khoa'}
                                                                    </small>
                                                                </div>
                                                            </button>
                                                        ))
                                                    ) : (
                                                        <div className="doctor-search-empty">
                                                            Không tìm thấy bác sĩ phù hợp.
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </>
                                    )}

                                    {doctors.length === 0 && (
                                        <small>
                                            Chưa có bác sĩ. Hãy tạo bác sĩ trước khi đăng ký lịch làm việc.
                                        </small>
                                    )}
                                </div>

                                {doctors.length === 0 && (
                                    <small>
                                        Chưa có bác sĩ. Hãy tạo bác sĩ trước
                                        khi đăng ký lịch làm việc.
                                    </small>
                                )}
                            </div>

                            {/* Khoảng thời gian áp dụng */}
                            <div className="schedule-form-row">
                                <div className="schedule-form-group">
                                    <label>Ngày bắt đầu áp dụng *</label>

                                    <input
                                        type="date"
                                        name="startDate"
                                        min={getToday()}
                                        value={form.startDate}
                                        onChange={handleFormChange}
                                        required
                                    />
                                </div>

                                <div className="schedule-form-group">
                                    <label>Ngày kết thúc áp dụng *</label>

                                    <input
                                        type="date"
                                        name="endDate"
                                        min={form.startDate || getToday()}
                                        value={form.endDate}
                                        onChange={handleFormChange}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Quy tắc các ngày trong tuần */}
                            <div className="schedule-slots-heading">
                                <strong>Các ngày và ca làm việc trong tuần</strong>

                                <button
                                    type="button"
                                    onClick={addRule}
                                    className="schedule-add-slot"
                                >
                                    + Thêm ca làm việc
                                </button>
                            </div>


                            <div className="ds-rule-list">
                                {form.weeklyRules.map((rule, index) => (
                                    <div className="ds-rule-row" key={index}>

                                        <div className="ds-rule-field">
                                            <label>Thứ</label>
                                            <select
                                                value={rule.dayOfWeek}
                                                onChange={(event) =>
                                                    updateRule(index, 'dayOfWeek', event.target.value)
                                                }
                                            >
                                                {WEEK_DAYS.map(day => (
                                                    <option key={day.value} value={day.value}>
                                                        {day.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="ds-rule-field">
                                            <label>Ca làm việc</label>
                                            <select
                                                value={rule.shift}
                                                onChange={(event) =>
                                                    updateRule(index, 'shift', event.target.value)
                                                }
                                            >
                                                {SHIFT_OPTIONS.map(shift => (
                                                    <option key={shift.value} value={shift.value}>
                                                        {shift.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="ds-rule-field">
                                            <label>Bắt đầu</label>
                                            <input
                                                type="text"
                                                value={rule.startTime}
                                                placeholder="08:00"
                                                maxLength={5}
                                                inputMode="numeric"
                                                onChange={(event) =>
                                                    updateRule(index, 'startTime', event.target.value)
                                                }
                                                required
                                            />
                                        </div>

                                        <div className="ds-rule-field">
                                            <label>Kết thúc</label>
                                            <input
                                                type="text"
                                                value={rule.endTime}
                                                placeholder="12:00"
                                                maxLength={5}
                                                inputMode="numeric"
                                                onChange={(event) =>
                                                    updateRule(index, 'endTime', event.target.value)
                                                }
                                                required
                                            />
                                        </div>

                                        <button
                                            type="button"
                                            className="ds-remove-rule"
                                            onClick={() => removeRule(index)}
                                            disabled={form.weeklyRules.length === 1}
                                            title="Xóa ca làm việc"
                                        >
                                            ×
                                        </button>

                                    </div>
                                ))}
                            </div>

                            <div className="schedule-modal-actions">
                                <button
                                    type="button"
                                    className="schedule-cancel"
                                    onClick={closeForm}
                                    disabled={saving}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="schedule-save"
                                    disabled={saving || doctors.length === 0}
                                >
                                    {saving
                                        ? 'Đang đăng ký...'
                                        : 'Đăng ký lịch tuần'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}
            {/* Modal sửa lịch làm việc */}
            {editingSchedule && (
                <div className="schedule-modal-overlay">
                    <div className="schedule-modal schedule-edit-modal">

                        <div className="schedule-modal-header">
                            <div>
                                <h2>Sửa lịch làm việc</h2>
                                <p>
                                    Bác sĩ: {editingSchedule.doctorName}
                                </p>
                                <p>
                                    Ngày làm việc: {formatDate(editingSchedule.date)}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="schedule-close"
                                onClick={closeEditForm}
                                disabled={saving}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleUpdateSchedule}>

                            <div className="schedule-form-group">
                                <label>Ca làm việc *</label>

                                <select
                                    name="shift"
                                    value={editForm.shift}
                                    onChange={handleEditChange}
                                    required
                                >
                                    <option value="morning">Buổi sáng</option>
                                    <option value="afternoon">Buổi chiều</option>
                                </select>
                            </div>

                            <div className="schedule-form-row">

                                <div className="schedule-form-group">
                                    <label>Giờ bắt đầu *</label>

                                    <input
                                        type="text"
                                        name="startTime"
                                        value={editForm.startTime}
                                        onChange={handleEditChange}
                                        placeholder="HH:mm"
                                        maxLength={5}
                                        inputMode="numeric"
                                        pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
                                        required
                                    />
                                </div>

                                <div className="schedule-form-group">
                                    <label>Giờ kết thúc *</label>

                                    <input
                                        type="text"
                                        name="endTime"
                                        value={editForm.endTime}
                                        onChange={handleEditChange}
                                        placeholder="HH:mm"
                                        maxLength={5}
                                        inputMode="numeric"
                                        pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
                                        required
                                    />
                                </div>

                            </div>

                            {error && (
                                <div className="schedule-message error">
                                    {error}
                                </div>
                            )}

                            <div className="schedule-modal-actions">
                                <button
                                    type="button"
                                    className="schedule-cancel"
                                    onClick={closeEditForm}
                                    disabled={saving}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="schedule-save"
                                    disabled={saving}
                                >
                                    {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}