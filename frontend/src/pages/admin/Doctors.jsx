
import { useEffect, useMemo, useState } from 'react';
import {
    apiRequest,
    resolveMediaUrl
} from '../../api/apiClient';
import './Doctors.css';

const EMPTY_FORM = {
    name: '',
    email: '',
    password: '',
    dateOfBirth: '',
    gender: '',
    phone: '',
    address: '',
    specialtyId: '',
    degree: '',
    experienceYears: 0,
    fee: 0,
    introduction: ''
};

export default function Doctors() {
    const [doctors, setDoctors] = useState([]);
    const [specialties, setSpecialties] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [phoneError, setPhoneError] = useState('');

    const [keyword, setKeyword] = useState('');
    const [specialtyFilter, setSpecialtyFilter] = useState('all');

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editingDoctor, setEditingDoctor] = useState(null);
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState('');


    async function loadData() {
        setLoading(true);
        setError('');

        try {
            const [doctorResult, specialtyResult] = await Promise.all([
                apiRequest('/api/admin/doctors'),
                apiRequest('/api/admin/specialties')
            ]);

            setDoctors(
                Array.isArray(doctorResult)
                    ? doctorResult
                    : doctorResult?.content || []
            );

            setSpecialties(
                Array.isArray(specialtyResult)
                    ? specialtyResult
                    : specialtyResult?.content || []
            );

        } catch (err) {
            setError(err.message || 'Không thể tải dữ liệu bác sĩ.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);
    useEffect(() => {
        if (!photoFile) {
            setPhotoPreview('');
            return undefined;
        }

        const previewUrl = URL.createObjectURL(photoFile);

        setPhotoPreview(previewUrl);

        return () => {
            URL.revokeObjectURL(previewUrl);
        };
    }, [photoFile]);

    function handlePhotoChange(event) {

        const file = event.target.files?.[0] || null;

        if (!file) {
            setPhotoFile(null);
            return;
        }

        if (!['image/jpeg', 'image/png'].includes(file.type)) {
            setError('Ảnh phải có định dạng JPG hoặc PNG.');
            event.target.value = '';
            setPhotoFile(null);
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('Ảnh không được vượt quá 5 MB.');
            event.target.value = '';
            setPhotoFile(null);
            return;
        }

        setError('');
        setPhotoFile(file);
    }

    async function uploadDoctorPhoto(doctorId) {

        if (!photoFile) return;

        const data = new FormData();

        data.append('photo', photoFile);

        await apiRequest(
            `/api/admin/doctors/${doctorId}/photo`,
            {
                method: 'POST',
                body: data
            }
        );
    }

    const filteredDoctors = useMemo(() => {
        const search = keyword.trim().toLowerCase();

        return doctors.filter((doctor) => {
            const name = doctor.name || '';
            const email = doctor.email || '';
            const phone = doctor.phone || '';

            const specialtyId =
                doctor.specialtyId ??
                doctor.specialty?.id ??
                '';

            const matchesKeyword =
                !search ||
                name.toLowerCase().includes(search) ||
                email.toLowerCase().includes(search) ||
                phone.toLowerCase().includes(search);

            const matchesSpecialty =
                specialtyFilter === 'all' ||
                String(specialtyId) === specialtyFilter;

            return matchesKeyword && matchesSpecialty;
        });
    }, [doctors, keyword, specialtyFilter]);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    function openForm() {
        setForm(EMPTY_FORM);
        setError('');
        setSuccess('');
        setShowForm(true);
        setPhotoFile(null);
    }

    function openEditForm(doctor) {
        setEditingDoctor(doctor);

        setForm({
            name: doctor.name || '',
            email: doctor.email || '',
            password: '',
            dateOfBirth: doctor.dateOfBirth || '',
            gender: doctor.gender || '',
            phone: doctor.phone || '',
            address: doctor.address || '',
            specialtyId: String(
                doctor.specialtyId ?? doctor.specialty?.id ?? ''
            ),
            degree: doctor.degree || '',
            experienceYears: doctor.experienceYears ?? 0,
            fee: doctor.fee ?? 0,
            introduction: doctor.introduction || ''

        });

        setError('');
        setSuccess('');
        setShowForm(true);
        setPhotoFile(null);
    }

    function closeForm() {
        setShowForm(false);
        setEditingDoctor(null);
        setForm(EMPTY_FORM);
        setPhotoFile(null);
    }

    async function handleDeleteDoctor(doctor) {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa bác sĩ ${doctor.name} và tài khoản ${doctor.email}?`
        );

        if (!confirmed) return;

        setError('');
        setSuccess('');

        try {
            await apiRequest(`/api/admin/doctors/${doctor.id}`, {
                method: 'DELETE'
            });

            setSuccess(
                `Đã xóa bác sĩ ${doctor.name} và tài khoản đăng nhập.`
            );

            await loadData();

        } catch (err) {
            setError(
                err.message || 'Không thể xóa bác sĩ.'
            );
        }
    }


    async function handleSubmit(event) {
        event.preventDefault();

        setError('');
        setSuccess('');

        const isEditing = Boolean(editingDoctor);

        if (!form.name.trim()) {
            setError('Vui lòng nhập họ tên bác sĩ.');
            return;
        }

        if (!isEditing && !form.email.trim()) {
            setError('Vui lòng nhập email.');
            return;
        }

        if (!isEditing && form.password.length < 8) {
            setError('Mật khẩu phải có ít nhất 8 ký tự.');
            return;
        }

        if (!/^[0-9]{10}$/.test(form.phone.trim())) {
            setPhoneError('Số điện thoại phải có đúng 10 chữ số.');
            return;
        }

        setPhoneError('');

        const payload = {
            name: form.name.trim(),
            dateOfBirth: form.dateOfBirth || null,
            gender: form.gender || null,
            phone: form.phone.trim(),
            address: form.address || null,

            // Chuyên khoa không bắt buộc
            specialtyId: form.specialtyId
                ? Number(form.specialtyId)
                : null,

            degree: form.degree.trim() || null,
            experienceYears: Number(form.experienceYears),
            fee: Number(form.fee),
            introduction: form.introduction.trim() || null
        };

        setSaving(true);

        try {
            let doctorId = editingDoctor?.id;

            if (isEditing) {
                await apiRequest(
                    `/api/admin/doctors/${editingDoctor.id}`,
                    {
                        method: 'PUT',
                        body: JSON.stringify(payload)
                    }
                );

                setSuccess('Cập nhật thông tin bác sĩ thành công.');

            } else {
                // Tạo bác sĩ trước
                const savedDoctor = await apiRequest(
                    '/api/admin/doctors',
                    {
                        method: 'POST',
                        body: JSON.stringify({
                            ...payload,
                            email: form.email.trim(),
                            password: form.password
                        })
                    }
                );

                doctorId = savedDoctor?.id;

                setSuccess('Thêm bác sĩ thành công.');
            }

            // Sau khi có ID mới tiến hành upload ảnh
            if (photoFile && doctorId) {
                try {
                    await uploadDoctorPhoto(doctorId);
                } catch (photoError) {
                    setSuccess(
                        `Đã lưu thông tin bác sĩ nhưng tải ảnh thất bại: ${photoError.message}`
                    );
                }
            }

            closeForm();
            await loadData();

        } catch (err) {
            setError(
                err.message ||
                (isEditing
                    ? 'Không thể cập nhật bác sĩ.'
                    : 'Không thể thêm bác sĩ.')
            );
        } finally {
            setSaving(false);
        }
    }


    function formatMoney(value) {
        return Number(value || 0).toLocaleString('vi-VN') + ' đ';
    }

    return (
        <div className="doctors-page">

            <div className="doctors-heading">
                <div>
                    <h1>Quản lý bác sĩ</h1>
                    <p>Quản lý danh sách và thông tin bác sĩ phòng khám</p>
                </div>

                <button
                    className="doctor-add-button"
                    onClick={openForm}
                >
                    + Thêm bác sĩ
                </button>
            </div>

            {error && (
                <div className="doctor-message error">
                    {error}
                </div>
            )}

            {success && (
                <div className="doctor-message success">
                    {success}
                </div>
            )}

            <div className="doctor-summary">
                <div>
                    <span>Tổng số bác sĩ</span>
                    <strong>{doctors.length}</strong>
                </div>

                <div>
                    <span>Chuyên khoa</span>
                    <strong>{specialties.length}</strong>
                </div>
            </div>

            <div className="doctor-toolbar">

                <input
                    type="text"
                    placeholder="Tìm theo tên, email hoặc số điện thoại..."
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                />

                <select
                    value={specialtyFilter}
                    onChange={(event) => setSpecialtyFilter(event.target.value)}
                >
                    <option value="all">Tất cả chuyên khoa</option>

                    {specialties.map((specialty) => (
                        <option
                            key={specialty.id}
                            value={String(specialty.id)}
                        >
                            {specialty.name}
                        </option>
                    ))}
                </select>

            </div>

            <div className="doctor-table-wrapper">
                <table className="doctor-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Bác sĩ</th>
                            <th>Email</th>
                            <th>Số điện thoại</th>
                            <th>Chuyên khoa</th>
                            <th>Học vị</th>
                            <th>Kinh nghiệm</th>
                            <th>Phí khám</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="8" className="doctor-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : filteredDoctors.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="doctor-empty">
                                    Không tìm thấy bác sĩ.
                                </td>
                            </tr>
                        ) : (
                            filteredDoctors.map((doctor) => (
                                <tr key={doctor.id}>
                                    <td>{doctor.id}</td>

                                    <td className="doctor-name">
                                        <div className="doctor-name-cell">

                                            {doctor.photoUrl ? (
                                                <img
                                                    className="doctor-list-avatar"
                                                    src={resolveMediaUrl(doctor.photoUrl)}
                                                    alt={`Ảnh ${doctor.name}`}
                                                />
                                            ) : (
                                                <div className="doctor-list-avatar doctor-list-avatar-fallback">
                                                    {(doctor.name || 'BS')
                                                        .trim()
                                                        .split(/\s+/)
                                                        .slice(-2)
                                                        .map(word => word[0])
                                                        .join('')
                                                        .toUpperCase()}
                                                </div>
                                            )}

                                            <span>{doctor.name || '--'}</span>

                                        </div>
                                    </td>

                                    <td>{doctor.email || '--'}</td>

                                    <td>{doctor.phone || '--'}</td>

                                    <td>
                                        {doctor.specialtyName ||
                                            doctor.specialty?.name ||
                                            '--'}
                                    </td>

                                    <td>{doctor.degree || '--'}</td>

                                    <td>
                                        {doctor.experienceYears ?? 0} năm
                                    </td>

                                    <td>{formatMoney(doctor.fee)}</td>
                                    <td>
                                        <div className="doctor-actions">
                                            <button
                                                type="button"
                                                className="doctor-edit-button"
                                                onClick={() => openEditForm(doctor)}
                                            >
                                                Sửa
                                            </button>

                                            <button
                                                type="button"
                                                className="doctor-delete-button"
                                                onClick={() => handleDeleteDoctor(doctor)}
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

            {showForm && (
                <div className="doctor-modal-overlay">
                    <div className="doctor-modal">

                        <div className="doctor-modal-header">
                            <h2>
                                {editingDoctor
                                    ? 'Cập nhật thông tin bác sĩ'
                                    : 'Thêm bác sĩ mới'}
                            </h2>

                            <p>
                                {editingDoctor
                                    ? `Mã bác sĩ: ${editingDoctor.id}`
                                    : 'Tạo tài khoản và hồ sơ bác sĩ'}
                            </p>

                            <button
                                type="button"
                                className="doctor-close-button"
                                onClick={closeForm}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="doctor-form-grid">
                                <div className="doctor-form-group full-width doctor-photo-form-group">

                                    <label>Ảnh đại diện bác sĩ</label>

                                    <div className="doctor-photo-upload-row">

                                        <div className="doctor-photo-preview">

                                            {(photoPreview || editingDoctor?.photoUrl) ? (
                                                <img
                                                    src={
                                                        photoPreview ||
                                                        resolveMediaUrl(editingDoctor.photoUrl)
                                                    }
                                                    alt="Ảnh xem trước bác sĩ"
                                                />
                                            ) : (
                                                <span>Ảnh bác sĩ</span>
                                            )}

                                        </div>

                                        <div className="doctor-photo-file-control">

                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg"
                                                onChange={handlePhotoChange}
                                            />

                                            <small>
                                                JPG hoặc PNG, tối đa 5 MB.
                                            </small>

                                            {photoFile && (
                                                <small>
                                                    Đã chọn: {photoFile.name}
                                                </small>
                                            )}

                                        </div>

                                    </div>
                                </div>

                                <div className="doctor-form-group">
                                    <label>Họ và tên *</label>
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Nhập họ tên"
                                        required
                                    />
                                </div>

                                {!editingDoctor && (
                                    <div className="doctor-form-group">
                                        <label>Email đăng nhập *</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={form.email}
                                            onChange={handleChange}
                                            placeholder="doctor@gmail.com"
                                            required
                                        />
                                    </div>
                                )}

                                {!editingDoctor && (
                                    <div className="doctor-form-group">
                                        <label>Mật khẩu *</label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={form.password}
                                            onChange={handleChange}
                                            placeholder="Ít nhất 8 ký tự"
                                            minLength={8}
                                            required
                                        />
                                    </div>
                                )}

                                <div className="doctor-form-group">
                                    <label>Số điện thoại *</label>

                                    <input
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\D/g, '');

                                            if (value.length <= 10) {
                                                setForm(prev => ({
                                                    ...prev,
                                                    phone: value
                                                }));

                                                setPhoneError('');
                                            }
                                        }}
                                        placeholder="Nhập số điện thoại (10 chữ số)"
                                        maxLength={10}
                                        className={phoneError ? 'input-error' : ''}
                                        required
                                    />

                                    {phoneError && (
                                        <small className="field-error">
                                            {phoneError}
                                        </small>
                                    )}
                                </div>

                                <div className="doctor-form-group">
                                    <label>Ngày sinh</label>
                                    <input
                                        type="date"
                                        name="dateOfBirth"
                                        value={form.dateOfBirth}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="doctor-form-group">
                                    <label>Giới tính</label>
                                    <select
                                        name="gender"
                                        value={form.gender}
                                        onChange={handleChange}
                                    >
                                        <option value="">Chọn giới tính</option>
                                        <option value="Nam">Nam</option>
                                        <option value="Nữ">Nữ</option>
                                        <option value="Khác">Khác</option>
                                    </select>
                                </div>

                                <div className="doctor-form-group">
                                    <label>Chuyên khoa *</label>
                                    <select
                                        name="specialtyId"
                                        value={form.specialtyId ?? ""}
                                        onChange={handleChange}
                                    >
                                        <option value="">
                                            Chưa có
                                        </option>

                                        {specialties.map((specialty) => (
                                            <option
                                                key={specialty.id}
                                                value={specialty.id}
                                            >
                                                {specialty.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="doctor-form-group">
                                    <label>Học vị</label>
                                    <input
                                        name="degree"
                                        value={form.degree}
                                        onChange={handleChange}
                                        placeholder="Ví dụ: Thạc sĩ"
                                    />
                                </div>

                                <div className="doctor-form-group">
                                    <label>Số năm kinh nghiệm</label>
                                    <input
                                        type="number"
                                        name="experienceYears"
                                        min="0"
                                        value={form.experienceYears}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="doctor-form-group">
                                    <label>Phí khám (VNĐ)</label>
                                    <input
                                        type="number"
                                        name="fee"
                                        min="0"
                                        value={form.fee}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="doctor-form-group full-width">
                                    <label>Địa chỉ</label>
                                    <textarea
                                        name="address"
                                        rows="3"
                                        value={form.address}
                                        onChange={handleChange}
                                        placeholder="Nhập địa chỉ"
                                    />
                                </div>

                                <div className="doctor-form-group full-width">

                                    <label>Giới thiệu về bác sĩ</label>

                                    <textarea
                                        name="introduction"
                                        rows="6"
                                        value={form.introduction || ''}
                                        onChange={handleChange}
                                        maxLength={5000}
                                        placeholder="Nhập phần giới thiệu bác sĩ, quá trình công tác, thế mạnh chuyên môn, kinh nghiệm, thành tựu và phương pháp thăm khám..."
                                    />

                                    <small className="doctor-introduction-count">
                                        {(form.introduction || '').length}/5000 ký tự
                                    </small>

                                </div>


                            </div>

                            <div className="doctor-modal-actions">
                                <button
                                    type="button"
                                    className="doctor-cancel-button"
                                    onClick={closeForm}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="doctor-save-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Đang lưu...'
                                        : editingDoctor
                                            ? 'Lưu thay đổi'
                                            : 'Thêm bác sĩ'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
