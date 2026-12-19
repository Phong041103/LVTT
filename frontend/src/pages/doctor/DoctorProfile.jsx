
import { useEffect, useState } from 'react';
import {
    apiRequest,
    resolveMediaUrl
} from '../../api/apiClient';
import './DoctorProfile.css';

const EMPTY_PROFILE = {
    id: '',
    email: '',
    name: '',
    dateOfBirth: '',
    gender: '',
    phone: '',
    address: '',
    specialty: '',
    degree: '',
    experienceYears: '',
    fee: '',
    photoUrl: ''
};

export default function DoctorProfile() {
    const [profile, setProfile] = useState(EMPTY_PROFILE);
    const [form, setForm] = useState(EMPTY_PROFILE);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: ''
    });

    const [changingPassword, setChangingPassword] =
        useState(false);

    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState('');
    const [uploadingPhoto, setUploadingPhoto] = useState(false);

    // =====================================
    // TẢI HỒ SƠ BÁC SĨ
    // =====================================

    async function loadProfile() {
        setLoading(true);
        setError('');

        try {
            const result = await apiRequest('/api/doctor/me');

            const data = {
                ...EMPTY_PROFILE,
                ...result,
                dateOfBirth: result?.dateOfBirth || ''
            };

            setProfile(data);
            setForm(data);

        } catch (err) {
            setError(
                err.message || 'Không thể tải thông tin bác sĩ.'
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadProfile();
    }, []);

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
        setSuccess('');
        setPhotoFile(file);
    }

    async function handleUploadPhoto() {

        if (!photoFile) {
            setError('Vui lòng chọn ảnh trước khi tải lên.');
            return;
        }

        setUploadingPhoto(true);
        setError('');
        setSuccess('');

        try {

            const data = new FormData();

            data.append('photo', photoFile);

            const result = await apiRequest(
                '/api/doctor/me/photo',
                {
                    method: 'POST',
                    body: data
                }
            );

            setProfile(prev => ({
                ...prev,
                photoUrl: result?.photoUrl || ''
            }));

            setPhotoFile(null);

            setSuccess('Cập nhật ảnh đại diện thành công.');

        } catch (err) {

            setError(
                err.message || 'Không thể cập nhật ảnh đại diện.'
            );

        } finally {

            setUploadingPhoto(false);
        }
    }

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

    // =====================================
    // CẬP NHẬT GIÁ TRỊ FORM
    // =====================================

    function handleChange(event) {
        const { name, value } = event.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    }

    // =====================================
    // LƯU THÔNG TIN CÁ NHÂN
    // =====================================

    async function handleUpdateProfile(event) {
        event.preventDefault();

        setError('');
        setSuccess('');

        if (!form.name.trim()) {
            setError('Vui lòng nhập họ và tên.');
            return;
        }

        setSaving(true);

        try {
            const payload = {
                name: form.name.trim(),
                dateOfBirth: form.dateOfBirth || null,
                gender: form.gender || null,
                phone: form.phone.trim(),
                address: form.address.trim()
            };

            const result = await apiRequest('/api/doctor/me', {
                method: 'PUT',
                body: JSON.stringify(payload)
            });

            const updated = {
                ...EMPTY_PROFILE,
                ...result,
                dateOfBirth: result?.dateOfBirth || ''
            };

            setProfile(updated);
            setForm(updated);

            setSuccess('Cập nhật thông tin cá nhân thành công.');

        } catch (err) {
            setError(
                err.message || 'Không thể cập nhật thông tin.'
            );
        } finally {
            setSaving(false);
        }
    }

    // =====================================
    // HỦY CHỈNH SỬA
    // =====================================

    function handleCancelEdit() {
        setForm(profile);
        setError('');
        setSuccess('');
    }

    // =====================================
    // CẬP NHẬT FORM MẬT KHẨU
    // =====================================

    function handlePasswordChange(event) {
        const { name, value } = event.target;

        setPasswordForm(prev => ({
            ...prev,
            [name]: value
        }));
    }

    // =====================================
    // ĐỔI MẬT KHẨU
    // =====================================

    async function handleChangePassword(event) {
        event.preventDefault();

        setPasswordError('');
        setPasswordSuccess('');

        if (
            !passwordForm.currentPassword ||
            !passwordForm.newPassword ||
            !passwordForm.confirmNewPassword
        ) {
            setPasswordError('Vui lòng nhập đầy đủ thông tin.');
            return;
        }

        if (passwordForm.newPassword.length < 8) {
            setPasswordError(
                'Mật khẩu mới phải có ít nhất 8 ký tự.'
            );
            return;
        }

        if (
            passwordForm.newPassword !==
            passwordForm.confirmNewPassword
        ) {
            setPasswordError(
                'Mật khẩu xác nhận không khớp.'
            );
            return;
        }

        setChangingPassword(true);

        try {
            await apiRequest('/api/doctor/change-password', {
                method: 'PUT',
                body: JSON.stringify(passwordForm)
            });

            setPasswordSuccess('Đổi mật khẩu thành công.');

            setPasswordForm({
                currentPassword: '',
                newPassword: '',
                confirmNewPassword: ''
            });

        } catch (err) {
            setPasswordError(
                err.message || 'Không thể đổi mật khẩu.'
            );
        } finally {
            setChangingPassword(false);
        }
    }

    // =====================================
    // HIỂN THỊ
    // =====================================

    if (loading) {
        return (
            <div className="doctor-profile-loading">
                Đang tải thông tin bác sĩ...
            </div>
        );
    }

    return (
        <div className="doctor-profile-page">

            {/* TIÊU ĐỀ */}
            <div className="doctor-profile-heading">
                <div>
                    <h1>Hồ sơ cá nhân</h1>
                    <p>
                        Xem và cập nhật thông tin tài khoản bác sĩ
                    </p>
                </div>
            </div>

            {error && (
                <div className="doctor-profile-alert error">
                    {error}
                </div>
            )}

            {success && (
                <div className="doctor-profile-alert success">
                    {success}
                </div>
            )}

            {/* THÔNG TIN TỔNG QUAN */}
            <section className="doctor-profile-card doctor-profile-summary">
                <div className="doctor-profile-avatar">

                    {(photoPreview || profile.photoUrl) ? (
                        <img
                            src={
                                photoPreview ||
                                resolveMediaUrl(profile.photoUrl)
                            }
                            alt={`Ảnh đại diện ${profile.name || 'bác sĩ'}`}
                        />
                    ) : (
                        (profile.name || 'BS')
                            .trim()
                            .split(/\s+/)
                            .slice(-2)
                            .map(word => word[0])
                            .join('')
                            .toUpperCase()
                    )}

                </div>


                <div className="doctor-profile-summary-info">
                    <h2>{profile.name || 'Bác sĩ'}</h2>
                    <p>{profile.specialty || 'Chưa cập nhật chuyên khoa'}</p>
                    <span>{profile.email}</span>
                </div>

                <div className="doctor-profile-status">
                    <span></span>
                    Tài khoản bác sĩ
                </div>
            </section>
            <div className="doctor-profile-photo-actions">

                <label className="doctor-profile-photo-select">

                    Chọn ảnh

                    <input
                        type="file"
                        accept="image/png,image/jpeg"
                        onChange={handlePhotoChange}
                    />

                </label>

                <button
                    type="button"
                    className="doctor-profile-button primary"
                    onClick={handleUploadPhoto}
                    disabled={!photoFile || uploadingPhoto}
                >
                    {uploadingPhoto
                        ? 'Đang tải...'
                        : 'Cập nhật ảnh'}
                </button>

                <small>JPG hoặc PNG, tối đa 5 MB</small>

            </div>

            {/* THÔNG TIN CÁ NHÂN */}
            <section className="doctor-profile-card">

                <div className="doctor-profile-card-heading">
                    <div>
                        <h2>Thông tin cá nhân</h2>
                        <p>
                            Cập nhật thông tin liên hệ và cá nhân
                        </p>
                    </div>
                </div>

                <form onSubmit={handleUpdateProfile}>

                    <div className="doctor-profile-form-grid">

                        <div className="doctor-profile-field">
                            <label>Email</label>
                            <input
                                type="email"
                                value={profile.email || ''}
                                disabled
                            />
                            <small>Email do hệ thống quản lý.</small>
                        </div>

                        <div className="doctor-profile-field">
                            <label>Họ và tên *</label>
                            <input
                                type="text"
                                name="name"
                                value={form.name || ''}
                                onChange={handleChange}
                                placeholder="Nhập họ và tên"
                                maxLength={255}
                                required
                            />
                        </div>

                        <div className="doctor-profile-field">
                            <label>Ngày sinh</label>
                            <input
                                type="date"
                                name="dateOfBirth"
                                value={form.dateOfBirth || ''}
                                onChange={handleChange}
                                max={new Date().toISOString().slice(0, 10)}
                            />
                        </div>

                        <div className="doctor-profile-field">
                            <label>Giới tính</label>
                            <select
                                name="gender"
                                value={form.gender || ''}
                                onChange={handleChange}
                            >
                                <option value="">Chọn giới tính</option>
                                <option value="Nam">Nam</option>
                                <option value="Nữ">Nữ</option>
                                <option value="Khác">Khác</option>
                            </select>
                        </div>

                        <div className="doctor-profile-field">
                            <label>Số điện thoại</label>
                            <input
                                type="tel"
                                name="phone"
                                value={form.phone || ''}
                                onChange={handleChange}
                                placeholder="Nhập số điện thoại"
                                maxLength={20}
                            />
                        </div>

                        <div className="doctor-profile-field full">
                            <label>Địa chỉ</label>
                            <input
                                type="text"
                                name="address"
                                value={form.address || ''}
                                onChange={handleChange}
                                placeholder="Nhập địa chỉ"
                                maxLength={500}
                            />
                        </div>
                    </div>

                    <div className="doctor-profile-actions">
                        <button
                            type="button"
                            className="doctor-profile-button secondary"
                            onClick={handleCancelEdit}
                            disabled={saving}
                        >
                            Hủy
                        </button>

                        <button
                            type="submit"
                            className="doctor-profile-button primary"
                            disabled={saving}
                        >
                            {saving
                                ? 'Đang lưu...'
                                : 'Lưu thay đổi'}
                        </button>
                    </div>
                </form>
            </section>

            {/* THÔNG TIN CHUYÊN MÔN */}
            <section className="doctor-profile-card">

                <div className="doctor-profile-card-heading">
                    <div>
                        <h2>Thông tin chuyên môn</h2>
                        <p>
                            Thông tin do quản trị viên quản lý
                        </p>
                    </div>
                </div>

                <div className="doctor-profile-form-grid">

                    <div className="doctor-profile-field">
                        <label>Chuyên khoa</label>
                        <input
                            value={profile.specialty || ''}
                            disabled
                        />
                    </div>

                    <div className="doctor-profile-field">
                        <label>Học vị</label>
                        <input
                            value={profile.degree || ''}
                            disabled
                        />
                    </div>

                    <div className="doctor-profile-field">
                        <label>Số năm kinh nghiệm</label>
                        <input
                            value={
                                profile.experienceYears == null
                                    ? ''
                                    : `${profile.experienceYears} năm`
                            }
                            disabled
                        />
                    </div>

                    <div className="doctor-profile-field">
                        <label>Phí khám</label>
                        <input
                            value={
                                profile.fee == null
                                    ? ''
                                    : `${Number(profile.fee).toLocaleString('vi-VN')} VNĐ`
                            }
                            disabled
                        />
                    </div>
                </div>
            </section>

            {/* ĐỔI MẬT KHẨU */}
            <section className="doctor-profile-card">

                <div className="doctor-profile-card-heading">
                    <div>
                        <h2>Đổi mật khẩu</h2>
                        <p>
                            Sử dụng mật khẩu hiện tại để thiết lập mật khẩu mới
                        </p>
                    </div>
                </div>

                {passwordError && (
                    <div className="doctor-profile-alert error">
                        {passwordError}
                    </div>
                )}

                {passwordSuccess && (
                    <div className="doctor-profile-alert success">
                        {passwordSuccess}
                    </div>
                )}

                <form onSubmit={handleChangePassword}>

                    <div className="doctor-profile-form-grid">

                        <div className="doctor-profile-field full">
                            <label>Mật khẩu hiện tại</label>
                            <input
                                type="password"
                                name="currentPassword"
                                value={passwordForm.currentPassword}
                                onChange={handlePasswordChange}
                                placeholder="Nhập mật khẩu hiện tại"
                                autoComplete="current-password"
                                required
                            />
                        </div>

                        <div className="doctor-profile-field">
                            <label>Mật khẩu mới</label>
                            <input
                                type="password"
                                name="newPassword"
                                value={passwordForm.newPassword}
                                onChange={handlePasswordChange}
                                placeholder="Tối thiểu 8 ký tự"
                                autoComplete="new-password"
                                minLength={8}
                                maxLength={72}
                                required
                            />
                        </div>

                        <div className="doctor-profile-field">
                            <label>Xác nhận mật khẩu mới</label>
                            <input
                                type="password"
                                name="confirmNewPassword"
                                value={passwordForm.confirmNewPassword}
                                onChange={handlePasswordChange}
                                placeholder="Nhập lại mật khẩu mới"
                                autoComplete="new-password"
                                required
                            />
                        </div>
                    </div>

                    <div className="doctor-profile-actions">
                        <button
                            type="submit"
                            className="doctor-profile-button primary"
                            disabled={changingPassword}
                        >
                            {changingPassword
                                ? 'Đang cập nhật...'
                                : 'Đổi mật khẩu'}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
