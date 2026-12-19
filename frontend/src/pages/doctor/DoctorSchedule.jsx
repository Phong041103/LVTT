
import { useEffect, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './DoctorSchedule.css';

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

const SLOT_DURATION = 30;

function getToday() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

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
        startDate: getToday(),
        endDate: getDefaultEndDate(),
        weeklyRules: [createEmptyRule()]
    };
}

function formatDate(value) {
    if (!value) return '--';

    const [year, month, day] = String(value).split('-');

    return `${day}/${month}/${year}`;
}

function getWeekday(dateValue) {
    if (!dateValue) return '';

    const [year, month, day] = dateValue.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const index = date.getDay();

    return index === 0 ? 'Chủ nhật' : `Thứ ${index + 1}`;
}

function shiftLabel(value) {
    return value === 'morning' ? 'Buổi sáng' : 'Buổi chiều';
}

function formatTime(value) {
    return value ? String(value).slice(0, 5) : '--:--';
}

function validateWeeklyForm(form) {
    if (!form.startDate || !form.endDate) {
        return 'Vui lòng chọn ngày bắt đầu và ngày kết thúc.';
    }

    if (form.startDate < getToday()) {
        return 'Ngày bắt đầu không được nằm trong quá khứ.';
    }

    if (form.endDate < form.startDate) {
        return 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.';
    }

    if (!form.weeklyRules.length) {
        return 'Vui lòng thêm ít nhất một ca làm việc.';
    }

    const registeredRules = new Set();
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

    for (const rule of form.weeklyRules) {
        if (
            !rule.dayOfWeek ||
            !rule.shift ||
            !rule.startTime ||
            !rule.endTime
        ) {
            return 'Vui lòng nhập đầy đủ thông tin các ca làm việc.';
        }

        if (
            !timeRegex.test(rule.startTime) ||
            !timeRegex.test(rule.endTime)
        ) {
            return 'Giờ làm việc không đúng định dạng.';
        }

        const key = `${rule.dayOfWeek}-${rule.shift}`;

        if (registeredRules.has(key)) {
            const day = WEEK_DAYS.find(
                item => item.value === rule.dayOfWeek
            );

            return `${day?.label || rule.dayOfWeek} đã được đăng ký ca này.`;
        }

        registeredRules.add(key);

        const [startHour, startMinute] = rule.startTime.split(':').map(Number);
        const [endHour, endMinute] = rule.endTime.split(':').map(Number);

        const start = startHour * 60 + startMinute;
        const end = endHour * 60 + endMinute;

        // Kiểm tra giờ làm việc phải phù hợp với ca đã chọn
        if (rule.shift === 'morning') {
            if (start < 8 * 60 || end > 12 * 60) {
                return 'Ca sáng chỉ được đăng ký trong khoảng 08:00 - 12:00.';
            }
        }

        if (rule.shift === 'afternoon') {
            if (start < 13 * 60 || end > 17 * 60) {
                return 'Ca chiều chỉ được đăng ký trong khoảng 13:00 - 17:00.';
            }
        }

        if (end <= start) {
            return 'Giờ kết thúc phải sau giờ bắt đầu.';
        }

        if ((end - start) % SLOT_DURATION !== 0) {
            return 'Thời gian làm việc phải chia hết cho 30 phút.';
        }
    }

    for (let i = 0; i < form.weeklyRules.length; i++) {
        for (let j = i + 1; j < form.weeklyRules.length; j++) {
            const first = form.weeklyRules[i];
            const second = form.weeklyRules[j];

            if (first.dayOfWeek !== second.dayOfWeek) continue;

            const overlap =
                first.startTime < second.endTime &&
                second.startTime < first.endTime;

            if (overlap) {
                const day = WEEK_DAYS.find(
                    item => item.value === first.dayOfWeek
                );

                return `${day?.label || first.dayOfWeek} có các ca bị chồng lấn giờ.`;
            }
        }
    }

    return '';
}

export default function DoctorSchedule() {
    const [schedules, setSchedules] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(createEmptyForm);

    const [editingSchedule, setEditingSchedule] = useState(null);
    const [editForm, setEditForm] = useState({
        shift: 'morning',
        startTime: '08:00',
        endTime: '12:00'
    });

    const [dateFilter, setDateFilter] = useState('');
    const [shiftFilter, setShiftFilter] = useState('all');
    const [selectedSlotIds, setSelectedSlotIds] = useState([]);
    const [updatingSlots, setUpdatingSlots] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const PAGE_SIZE = 5;

    // Tải lịch làm việc và các khung giờ của bác sĩ
    async function loadSchedules() {
        setLoading(true);
        setError('');

        try {
            const result = await apiRequest('/api/doctor/schedules');

            const scheduleList = Array.isArray(result) ? result : [];

            // API danh sách lịch trả về id, date, shift.
            // Lấy thêm các khung giờ cho từng lịch.
            const schedulesWithSlots = await Promise.all(
                scheduleList.map(async schedule => {
                    try {
                        const slots = await apiRequest(
                            `/api/doctor/schedules/${schedule.id}/slots`
                        );

                        return {
                            ...schedule,
                            slots: Array.isArray(slots) ? slots : []
                        };
                    } catch {
                        return {
                            ...schedule,
                            slots: []
                        };
                    }
                })
            );


            // Sắp xếp lịch làm việc theo ngày hiện tại
            const today = getToday();

            const shiftOrder = {
                morning: 1,
                afternoon: 2
            };

            schedulesWithSlots.sort((a, b) => {

                const dateA = String(a.date || '');
                const dateB = String(b.date || '');

                const aIsPast = dateA < today;
                const bIsPast = dateB < today;

                // Ưu tiên hôm nay và các ngày tương lai
                if (aIsPast !== bIsPast) {
                    return aIsPast ? 1 : -1;
                }

                // Các ngày hiện tại và tương lai:
                // Ngày gần nhất hiển thị trước
                if (!aIsPast) {
                    const dateCompare = dateA.localeCompare(dateB);

                    if (dateCompare !== 0) {
                        return dateCompare;
                    }
                }

                // Các ngày quá khứ:
                // Ngày gần nhất hiển thị trước
                else {
                    const dateCompare = dateB.localeCompare(dateA);

                    if (dateCompare !== 0) {
                        return dateCompare;
                    }
                }

                // Nếu cùng ngày, ca sáng hiển thị trước ca chiều
                const shiftA = shiftOrder[
                    String(a.shift || '').toLowerCase()
                ] || 99;

                const shiftB = shiftOrder[
                    String(b.shift || '').toLowerCase()
                ] || 99;

                return shiftA - shiftB;
            });

            setSchedules(schedulesWithSlots);

        } catch (err) {
            setError(err.message || 'Không thể tải lịch làm việc.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadSchedules();
    }, []);

    // Thống kê khung giờ
    const totalSlots = schedules.reduce(
        (total, item) => total + (item.slots?.length || 0),
        0
    );

    const availableSlots = schedules.reduce(
        (total, item) => total + (item.slots || []).filter(
            slot => String(slot.status).toLowerCase() === 'available'
        ).length,
        0
    );

    // Lọc lịch
    const filteredSchedules = schedules.filter(item => {
        const matchesDate = !dateFilter || item.date === dateFilter;

        const matchesShift =
            shiftFilter === 'all' || item.shift === shiftFilter;

        return matchesDate && matchesShift;
    });
    // Tính toán phân trang
    const totalPages = Math.ceil(filteredSchedules.length / PAGE_SIZE);

    const safeCurrentPage = Math.min(
        currentPage,
        Math.max(totalPages, 1)
    );

    const paginatedSchedules = filteredSchedules.slice(
        (safeCurrentPage - 1) * PAGE_SIZE,
        safeCurrentPage * PAGE_SIZE
    );

    // Chuyển trang
    function goToPage(page) {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
    }

    function openForm() {
        setForm(createEmptyForm());
        setError('');
        setSuccess('');
        setShowForm(true);
        setEditingSchedule(null);
    }

    function closeForm() {
        setShowForm(false);
        setForm(createEmptyForm());
    }

    function handleFormChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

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

    function removeRule(index) {
        setForm(previous => ({
            ...previous,
            weeklyRules: previous.weeklyRules.filter(
                (_, i) => i !== index
            )
        }));
    }

    function updateRule(index, field, value) {
        setForm(previous => ({
            ...previous,
            weeklyRules: previous.weeklyRules.map((rule, i) =>
                i === index
                    ? { ...rule, [field]: value }
                    : rule
            )
        }));
    }

    // Đăng ký lịch làm việc tuần
    async function handleSubmit(event) {
        event.preventDefault();

        setError('');
        setSuccess('');

        const validationError = validateWeeklyForm(form);

        if (validationError) {
            setError(validationError);
            return;
        }

        const payload = {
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
            await apiRequest('/api/doctor/schedules/weekly', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            setShowForm(false);
            setForm(createEmptyForm());
            setSuccess('Đăng ký lịch làm việc thành công.');

            await loadSchedules();
        } catch (err) {
            setError(err.message || 'Không thể đăng ký lịch làm việc.');
        } finally {
            setSaving(false);
        }
    }

    // Mở form sửa lịch
    function openEditSchedule(schedule) {
        const slots = [...(schedule.slots || [])].sort((a, b) =>
            String(a.start).localeCompare(String(b.start))
        );

        if (!slots.length) {
            setError('Lịch này chưa có khung giờ để chỉnh sửa.');
            return;
        }

        setEditingSchedule(schedule);

        setEditForm({
            shift: schedule.shift || 'morning',
            startTime: formatTime(slots[0].start),
            endTime: formatTime(slots[slots.length - 1].end)
        });

        setError('');
        setSuccess('');
        setShowForm(false);
    }

    function closeEditForm() {
        setEditingSchedule(null);
        setEditForm({
            shift: 'morning',
            startTime: '08:00',
            endTime: '12:00'
        });
    }

    function handleEditChange(event) {
        const { name, value } = event.target;

        setEditForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Gửi yêu cầu sửa lịch
    async function handleUpdateSchedule(event) {
        event.preventDefault();

        setError('');
        setSuccess('');

        const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

        if (
            !timeRegex.test(editForm.startTime) ||
            !timeRegex.test(editForm.endTime)
        ) {
            setError('Giờ phải đúng định dạng HH:mm.');
            return;
        }

        const [sh, sm] = editForm.startTime.split(':').map(Number);
        const [eh, em] = editForm.endTime.split(':').map(Number);

        const start = sh * 60 + sm;
        const end = eh * 60 + em;

        if (end <= start) {
            setError('Giờ kết thúc phải sau giờ bắt đầu.');
            return;
        }

        if ((end - start) % SLOT_DURATION !== 0) {
            setError('Thời gian làm việc phải chia hết cho 30 phút.');
            return;
        }

        setSaving(true);

        try {
            await apiRequest(
                `/api/doctor/schedules/${editingSchedule.id}`,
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

            await loadSchedules();
        } catch (err) {
            setError(err.message || 'Không thể cập nhật lịch làm việc.');
        } finally {
            setSaving(false);
        }
    }

    // Xóa lịch
    async function handleDeleteSchedule(schedule) {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa lịch ngày ${formatDate(schedule.date)} - ${shiftLabel(schedule.shift)}?\n\nLịch đã có khung giờ được sử dụng sẽ không thể xóa.`
        );

        if (!confirmed) return;

        setError('');
        setSuccess('');
        setDeletingId(schedule.id);

        try {
            await apiRequest(`/api/doctor/schedules/${schedule.id}`, {
                method: 'DELETE'
            });

            setSuccess('Xóa lịch làm việc thành công.');
            await loadSchedules();
        } catch (err) {
            setError(err.message || 'Không thể xóa lịch làm việc.');
        } finally {
            setDeletingId(null);
        }
    }

    // Chọn hoặc bỏ chọn một khung giờ
    function toggleSlotSelection(slot) {
        const status = String(slot.status || '').toLowerCase();

        if (!['available', 'unavailable'].includes(status)) {
            return;
        }

        const slotId = Number(slot.id);

        setSelectedSlotIds(previous =>
            previous.includes(slotId)
                ? previous.filter(id => id !== slotId)
                : [...previous, slotId]
        );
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
                    ? '/api/doctor/schedules/slots/block'
                    : '/api/doctor/schedules/slots/unblock',
                {
                    method: 'PATCH',
                    body: JSON.stringify(selectedSlotIds)
                }
            );

            setSelectedSlotIds([]);

            setSuccess(
                isBlock
                    ? 'Khóa khung giờ thành công.'
                    : 'Mở khóa khung giờ thành công.'
            );

            await loadSchedules();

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


    return (
        <div className="doctor-schedule-page">

            <div className="doctor-schedule-heading">
                <div>
                    <h1>Lịch làm việc</h1>
                    <p>
                        Đăng ký và quản lý các ca làm việc của bạn
                    </p>
                </div>

                <button
                    type="button"
                    className="ds-primary-button"
                    onClick={openForm}
                >
                    + Đăng ký lịch tuần
                </button>
            </div>

            {error && (
                <div className="ds-message error">{error}</div>
            )}

            {success && (
                <div className="ds-message success">{success}</div>
            )}

            <div className="ds-summary">
                <div className="ds-summary-card">
                    <span>Tổng lịch làm việc</span>
                    <strong>{schedules.length}</strong>
                </div>

                <div className="ds-summary-card">
                    <span>Tổng khung giờ</span>
                    <strong>{totalSlots}</strong>
                </div>

                <div className="ds-summary-card">
                    <span>Khung giờ còn trống</span>
                    <strong>{availableSlots}</strong>
                </div>
            </div>

            {/* FORM ĐĂNG KÝ LỊCH TUẦN */}
            {showForm && (
                <section className="ds-panel">
                    <div className="ds-panel-heading">
                        <div>
                            <h2>Đăng ký lịch làm việc hằng tuần</h2>
                            <p>
                                Chọn khoảng thời gian và các ca làm việc lặp lại
                            </p>
                        </div>

                        <button
                            type="button"
                            className="ds-close-button"
                            onClick={closeForm}
                        >
                            ×
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="ds-date-range">
                            <label>
                                Ngày bắt đầu
                                <input
                                    type="date"
                                    name="startDate"
                                    min={getToday()}
                                    value={form.startDate}
                                    onChange={handleFormChange}
                                    required
                                />
                            </label>

                            <label>
                                Ngày kết thúc
                                <input
                                    type="date"
                                    name="endDate"
                                    min={form.startDate}
                                    value={form.endDate}
                                    onChange={handleFormChange}
                                    required
                                />
                            </label>
                        </div>

                        <div className="ds-rule-heading">
                            <div>
                                <h3>Các ca làm việc trong tuần</h3>
                                <p>
                                    Mỗi khung giờ khám được tạo tự động theo
                                    từng khoảng 30 phút.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="ds-add-rule-button"
                                onClick={addRule}
                            >
                                + Thêm ca
                            </button>
                        </div>

                        <div className="ds-rule-list">
                            {form.weeklyRules.map((rule, index) => (
                                <div className="ds-rule-row" key={index}>
                                    <label>
                                        Thứ
                                        <select
                                            value={rule.dayOfWeek}
                                            onChange={event =>
                                                updateRule(
                                                    index,
                                                    'dayOfWeek',
                                                    event.target.value
                                                )
                                            }
                                        >
                                            {WEEK_DAYS.map(day => (
                                                <option
                                                    key={day.value}
                                                    value={day.value}
                                                >
                                                    {day.label}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label>
                                        Ca làm việc
                                        <select
                                            value={rule.shift}
                                            onChange={event =>
                                                updateRule(
                                                    index,
                                                    'shift',
                                                    event.target.value
                                                )
                                            }
                                        >
                                            {SHIFT_OPTIONS.map(shift => (
                                                <option
                                                    key={shift.value}
                                                    value={shift.value}
                                                >
                                                    {shift.label}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label>
                                        Bắt đầu
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            placeholder="08:00"
                                            maxLength={5}
                                            value={rule.startTime}
                                            onChange={event =>
                                                updateRule(
                                                    index,
                                                    'startTime',
                                                    event.target.value
                                                )
                                            }
                                            required
                                        />
                                    </label>

                                    <label>
                                        Kết thúc
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            placeholder="12:00"
                                            maxLength={5}
                                            value={rule.endTime}
                                            onChange={event =>
                                                updateRule(
                                                    index,
                                                    'endTime',
                                                    event.target.value
                                                )
                                            }
                                            required
                                        />
                                    </label>

                                    <button
                                        type="button"
                                        className="ds-remove-rule"
                                        onClick={() => removeRule(index)}
                                        disabled={form.weeklyRules.length === 1}
                                        title="Xóa ca"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="ds-form-actions">
                            <button
                                type="button"
                                className="ds-secondary-button"
                                onClick={closeForm}
                            >
                                Hủy
                            </button>

                            <button
                                type="submit"
                                className="ds-primary-button"
                                disabled={saving}
                            >
                                {saving ? 'Đang lưu...' : 'Lưu lịch làm việc'}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            {/* FORM SỬA LỊCH */}
            {editingSchedule && (
                <section className="ds-panel">
                    <div className="ds-panel-heading">
                        <div>
                            <h2>Chỉnh sửa lịch làm việc</h2>
                            <p>
                                {getWeekday(editingSchedule.date)},{' '}
                                {formatDate(editingSchedule.date)}
                            </p>
                        </div>

                        <button
                            type="button"
                            className="ds-close-button"
                            onClick={closeEditForm}
                        >
                            ×
                        </button>
                    </div>

                    <form onSubmit={handleUpdateSchedule}>
                        <div className="ds-edit-grid">
                            <label>
                                Ca làm việc
                                <select
                                    name="shift"
                                    value={editForm.shift}
                                    onChange={handleEditChange}
                                >
                                    {SHIFT_OPTIONS.map(shift => (
                                        <option
                                            key={shift.value}
                                            value={shift.value}
                                        >
                                            {shift.label}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label>
                                Giờ bắt đầu
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="08:00"
                                    maxLength={5}
                                    name="startTime"
                                    value={editForm.startTime}
                                    onChange={handleEditChange}
                                    required
                                />
                            </label>

                            <label>
                                Giờ kết thúc
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="12:00"
                                    maxLength={5}
                                    name="endTime"
                                    value={editForm.endTime}
                                    onChange={handleEditChange}
                                    required
                                />
                            </label>
                        </div>

                        <div className="ds-form-actions">
                            <button
                                type="button"
                                className="ds-secondary-button"
                                onClick={closeEditForm}
                            >
                                Hủy
                            </button>

                            <button
                                type="submit"
                                className="ds-primary-button"
                                disabled={saving}
                            >
                                {saving ? 'Đang cập nhật...' : 'Lưu thay đổi'}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            {/* BỘ LỌC */}
            <section className="ds-panel">
                <div className="ds-filter-row">
                    <div>
                        <h2>Danh sách lịch làm việc</h2>
                        <p>Các lịch đã đăng ký của tài khoản bác sĩ này</p>
                    </div>

                    <div className="ds-filters">
                        <label>
                            Ngày
                            <input
                                type="date"
                                value={dateFilter}
                                onChange={event => {
                                    setDateFilter(event.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                        </label>

                        <label>
                            Ca
                            <select
                                value={shiftFilter}
                                onChange={event => {
                                    setShiftFilter(event.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="all">Tất cả</option>
                                {SHIFT_OPTIONS.map(shift => (
                                    <option
                                        key={shift.value}
                                        value={shift.value}
                                    >
                                        {shift.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                </div>

                <div className="ds-slot-toolbar">
                    <span>
                        Đã chọn <strong>{selectedSlotIds.length}</strong> khung giờ
                    </span>

                    <div className="ds-slot-toolbar-actions">
                        <button
                            type="button"
                            className="ds-block-button"
                            onClick={() => updateSelectedSlots('block')}
                            disabled={selectedSlotIds.length === 0 || updatingSlots}
                        >
                            🔒 Khóa khung giờ
                        </button>

                        <button
                            type="button"
                            className="ds-unblock-button"
                            onClick={() => updateSelectedSlots('unblock')}
                            disabled={selectedSlotIds.length === 0 || updatingSlots}
                        >
                            🔓 Mở khóa
                        </button>

                        <button
                            type="button"
                            className="ds-clear-button"
                            onClick={() => setSelectedSlotIds([])}
                            disabled={selectedSlotIds.length === 0 || updatingSlots}
                        >
                            Bỏ chọn
                        </button>
                    </div>
                </div>


                {loading ? (
                    <div className="ds-empty">Đang tải lịch làm việc...</div>
                ) : filteredSchedules.length === 0 ? (
                    <div className="ds-empty">
                        <div className="ds-empty-icon">▤</div>
                        <strong>Chưa có lịch làm việc</strong>
                        <p>
                            Bạn có thể đăng ký lịch làm việc bằng nút
                            "Đăng ký lịch tuần" phía trên.
                        </p>
                    </div>
                ) : (
                    <div className="ds-schedule-list">
                        {paginatedSchedules.map(schedule => (
                            <article
                                className="ds-schedule-card"
                                key={schedule.id}
                            >
                                <div className="ds-schedule-main">
                                    <div className="ds-date-icon">▤</div>

                                    <div className="ds-schedule-info">
                                        <strong>
                                            {getWeekday(schedule.date)},{' '}
                                            {formatDate(schedule.date)}
                                        </strong>

                                        <span className={
                                            schedule.shift === 'morning'
                                                ? 'ds-shift morning'
                                                : 'ds-shift afternoon'
                                        }>
                                            {shiftLabel(schedule.shift)}
                                        </span>

                                        <small>
                                            {schedule.slots?.length || 0} khung giờ
                                        </small>
                                    </div>
                                </div>


                                <div className="ds-slot-list">
                                    {(schedule.slots || []).map(slot => {
                                        const status = String(slot.status || '').toLowerCase();

                                        const canSelect = ['available', 'unavailable'].includes(status);

                                        const isChecked = selectedSlotIds.includes(Number(slot.id));

                                        return (
                                            <div
                                                key={slot.id}
                                                className={`ds-slot ${status === 'available'
                                                    ? 'available'
                                                    : status === 'unavailable'
                                                        ? 'unavailable'
                                                        : 'used'
                                                    } ${isChecked ? 'selected' : ''}`}
                                            >
                                                <strong>
                                                    {formatTime(slot.start)} - {formatTime(slot.end)}
                                                </strong>

                                                <small>
                                                    {status === 'available'
                                                        ? 'Còn trống'
                                                        : status === 'unavailable'
                                                            ? 'Đã khóa'
                                                            : status === 'held'
                                                                ? 'Đang giữ chỗ'
                                                                : status === 'booked'
                                                                    ? 'Đã đặt'
                                                                    : slot.status || 'Chưa xác định'}
                                                </small>

                                                {canSelect && (
                                                    <label className="ds-slot-checkbox">
                                                        <input
                                                            type="checkbox"
                                                            checked={isChecked}
                                                            onChange={() => toggleSlotSelection(slot)}
                                                            disabled={updatingSlots}
                                                        />
                                                        Chọn
                                                    </label>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>


                                <div className="ds-schedule-actions">
                                    <button
                                        type="button"
                                        className="ds-edit-button"
                                        onClick={() => openEditSchedule(schedule)}
                                    >
                                        Sửa
                                    </button>

                                    <button
                                        type="button"
                                        className="ds-delete-button"
                                        disabled={deletingId === schedule.id}
                                        onClick={() => handleDeleteSchedule(schedule)}
                                    >
                                        {deletingId === schedule.id ? 'Đang xóa...' : 'Xóa'}
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>

                )}
                {totalPages > 1 && (
                    <div className="ds-pagination">
                        <div className="ds-pagination-info">
                        </div>

                        <div className="ds-pagination-buttons">
                            <button
                                type="button"
                                className="ds-page-button"
                                disabled={safeCurrentPage === 1}
                                onClick={() => goToPage(safeCurrentPage - 1)}
                            >
                                ‹
                            </button>

                            {Array.from(
                                { length: totalPages },
                                (_, index) => index + 1
                            ).map(page => (
                                <button
                                    type="button"
                                    key={page}
                                    className={`ds-page-button ${safeCurrentPage === page ? 'active' : ''
                                        }`}
                                    onClick={() => goToPage(page)}
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                type="button"
                                className="ds-page-button"
                                disabled={safeCurrentPage === totalPages}
                                onClick={() => goToPage(safeCurrentPage + 1)}
                            >
                                ›
                            </button>
                        </div>
                    </div>
                )}

            </section>
        </div>
    );
}
