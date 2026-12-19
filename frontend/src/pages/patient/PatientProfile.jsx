
import { useCallback, useEffect, useState } from 'react';

import {
    getMyProfiles,
    createMyProfile,
    updateMyProfile,
    deleteMyProfile,
    setMyPrimaryProfile,
    changePatientPassword,
} from '../../api/patientApi';

import { resolveMediaUrl } from '../../api/apiClient';

import './PatientProfile.css';

// ==========================================
// FORM MẶC ĐỊNH
// ==========================================

const EMPTY_PROFILE = {
    name: '',
    dateOfBirth: '',
    gender: 'Nam',
    phone: '',
    address: ''
};

const EMPTY_PASSWORD = {
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
};

// ==========================================
// HÀM HỖ TRỢ
// ==========================================

function formatDate(value) {
    if (!value) return 'Chưa cập nhật';

    const [year, month, day] = value.split('-');

    return `${day}/${month}/${year}`;
}

function getGender(value) {
    switch (value?.trim()) {
        case 'Nam':
            return 'Nam';
        case 'Nữ':
            return 'Nữ';
        case 'Khác':
            return 'Khác';
        default:
            return 'Chưa cập nhật';
    }
}

// ==========================================
// PATIENT PROFILE
// ==========================================

export default function PatientProfile() {

    const [profiles, setProfiles] = useState([]);

    const [activeTab, setActiveTab] = useState('personal');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    // Form hồ sơ
    const [showProfileForm, setShowProfileForm] = useState(false);

    const [editingId, setEditingId] = useState(null);

    const [profileForm, setProfileForm] = useState({
        ...EMPTY_PROFILE
    });

    // Form mật khẩu
    const [passwordForm, setPasswordForm] = useState({
        ...EMPTY_PASSWORD
    });

    const [savingPassword, setSavingPassword] = useState(false);

    // Tài khoản đăng nhập
    let currentUser = null;

    try {
        currentUser = JSON.parse(
            localStorage.getItem('lvtt_user') || 'null'
        );
    } catch {
        currentUser = null;
    }

    // ======================================
    // DANH SÁCH HỒ SƠ
    // ======================================

    const loadProfiles = useCallback(async () => {

        setLoading(true);
        setError('');

        try {
            const data = await getMyProfiles();

            setProfiles(
                Array.isArray(data) ? data : []
            );

        } catch (err) {
            setError(
                err.message || 'Không tải được hồ sơ bệnh nhân.'
            );
        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        loadProfiles();
    }, [loadProfiles]);

    // ======================================
    // PHÂN LOẠI HỒ SƠ
    // ======================================

    const primaryProfile = profiles.find(
        item => item.primary === true
    );

    const familyProfiles = profiles.filter(
        item => item.primary !== true
    );

    // ======================================
    // FORM HỒ SƠ
    // ======================================

    function updateProfileField(field, value) {

        setProfileForm(current => ({
            ...current,
            [field]: value
        }));

    }

    function openCreateForm() {

        setEditingId(null);

        setProfileForm({
            ...EMPTY_PROFILE
        });

        setShowProfileForm(true);

        setError('');
        setNotice('');
    }

    function openEditForm(profile) {

        setEditingId(profile.id);

        setProfileForm({
            name: profile.name || '',
            dateOfBirth: profile.dateOfBirth || '',
            gender: profile.gender || 'Nam',
            phone: profile.phone || '',
            address: profile.address || ''
        });

        setShowProfileForm(true);

        setError('');
        setNotice('');
    }

    function closeProfileForm() {

        setShowProfileForm(false);
        setEditingId(null);

        setProfileForm({
            ...EMPTY_PROFILE
        });

    }

    // ======================================
    // LƯU HỒ SƠ
    // ======================================

    async function handleSaveProfile(event) {

        event.preventDefault();

        if (!profileForm.name.trim()) {
            setError('Vui lòng nhập họ tên.');
            return;
        }

        setSaving(true);
        setError('');
        setNotice('');

        try {

            const payload = {
                name: profileForm.name.trim(),

                dateOfBirth:
                    profileForm.dateOfBirth || null,

                gender:
                    profileForm.gender || null,

                phone:
                    profileForm.phone.trim() || null,

                address:
                    profileForm.address.trim() || null
            };

            if (editingId) {

                await updateMyProfile(
                    editingId,
                    payload
                );

                setNotice('Cập nhật hồ sơ thành công.');

            } else {

                await createMyProfile(payload);

                setNotice('Thêm hồ sơ người thân thành công.');

            }

            closeProfileForm();

            await loadProfiles();

        } catch (err) {

            setError(
                err.message || 'Không thể lưu hồ sơ.'
            );

        } finally {
            setSaving(false);
        }

    }

    // ======================================
    // XÓA HỒ SƠ NGƯỜI THÂN
    // ======================================

    async function handleDeleteProfile(profile) {

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa hồ sơ của ${profile.name}?`
        );

        if (!confirmed) return;

        setError('');
        setNotice('');

        try {

            await deleteMyProfile(profile.id);

            setNotice('Xóa hồ sơ người thân thành công.');

            await loadProfiles();

        } catch (err) {

            setError(
                err.message || 'Không thể xóa hồ sơ.'
            );

        }

    }

    // ======================================
    // ĐẶT HỒ SƠ CHÍNH
    // ======================================

    async function handleSetPrimary(profile) {

        const confirmed = window.confirm(
            `Bạn muốn chọn ${profile.name} làm hồ sơ cá nhân chính?`
        );

        if (!confirmed) return;

        setError('');
        setNotice('');

        try {

            await setMyPrimaryProfile(profile.id);

            setNotice(
                `Đã chuyển ${profile.name} thành hồ sơ cá nhân chính.`
            );

            await loadProfiles();

            setActiveTab('personal');

        } catch (err) {

            setError(
                err.message || 'Không thể thay đổi hồ sơ chính.'
            );

        }

    }

    // ======================================
    // ĐỔI MẬT KHẨU
    // ======================================

    function updatePasswordField(field, value) {

        setPasswordForm(current => ({
            ...current,
            [field]: value
        }));

    }

    async function handleChangePassword(event) {

        event.preventDefault();

        setError('');
        setNotice('');

        if (passwordForm.newPassword.length < 8) {
            setError('Mật khẩu mới phải có ít nhất 8 ký tự.');
            return;
        }

        if (
            passwordForm.newPassword !==
            passwordForm.confirmNewPassword
        ) {
            setError('Mật khẩu xác nhận không khớp.');
            return;
        }

        setSavingPassword(true);

        try {

            await changePatientPassword(passwordForm);

            setPasswordForm({
                ...EMPTY_PASSWORD
            });

            setNotice('Đổi mật khẩu thành công.');

        } catch (err) {

            setError(
                err.message || 'Không thể đổi mật khẩu.'
            );

        } finally {
            setSavingPassword(false);
        }

    }

    // ======================================
    // THẺ HỒ SƠ
    // ======================================

    function ProfileCard({ profile, primary = false }) {

        return (
            <article className="patient-profile-card">

                <div className="profile-card-top">

                    <div className="profile-avatar">
                        {profile.photoUrl ? (
                            <img
                                src={resolveMediaUrl(profile.photoUrl)}
                                alt={profile.name}
                            />
                        ) : (
                            <span className="material-symbols-outlined">
                                person
                            </span>
                        )}
                    </div>

                    <div className="profile-card-name">

                        <h3>{profile.name}</h3>

                        <span className={
                            primary
                                ? 'profile-type primary'
                                : 'profile-type family'
                        }>
                            {primary
                                ? 'Hồ sơ cá nhân'
                                : 'Hồ sơ người thân'}
                        </span>

                    </div>

                    {primary && (
                        <span
                            className="material-symbols-outlined profile-verified"
                            title="Hồ sơ chính"
                        >
                            verified
                        </span>
                    )}

                </div>

                <div className="profile-card-information">

                    <div>
                        <span className="material-symbols-outlined">
                            cake
                        </span>

                        <div>
                            <small>Ngày sinh</small>
                            <strong>
                                {formatDate(profile.dateOfBirth)}
                            </strong>
                        </div>
                    </div>

                    <div>
                        <span className="material-symbols-outlined">
                            person
                        </span>

                        <div>
                            <small>Giới tính</small>
                            <strong>
                                {getGender(profile.gender)}
                            </strong>
                        </div>
                    </div>

                    <div>
                        <span className="material-symbols-outlined">
                            call
                        </span>

                        <div>
                            <small>Số điện thoại</small>
                            <strong>
                                {profile.phone || 'Chưa cập nhật'}
                            </strong>
                        </div>
                    </div>

                    <div>
                        <span className="material-symbols-outlined">
                            location_on
                        </span>

                        <div>
                            <small>Địa chỉ</small>
                            <strong>
                                {profile.address || 'Chưa cập nhật'}
                            </strong>
                        </div>
                    </div>

                </div>

                <div className="profile-card-actions">

                    <button
                        type="button"
                        onClick={() => openEditForm(profile)}
                    >
                        <span className="material-symbols-outlined">
                            edit
                        </span>
                        Chỉnh sửa
                    </button>

                    {!primary && (
                        <>
                            <button
                                type="button"
                                onClick={() => handleSetPrimary(profile)}
                            >
                                <span className="material-symbols-outlined">
                                    person_check
                                </span>
                                Đặt làm chính
                            </button>

                            <button
                                type="button"
                                className="delete"
                                onClick={() => handleDeleteProfile(profile)}
                            >
                                <span className="material-symbols-outlined">
                                    delete
                                </span>
                                Xóa
                            </button>
                        </>
                    )}

                </div>

            </article>
        );
    }

    // ======================================
    // GIAO DIỆN CHÍNH
    // ======================================

    return (
        <div className="patient-profile-page">

            {/* HEADER */}

            <section className="patient-profile-hero">
                <div className="patient-profile-container">

                    <span>DT01 CLINIC / TÀI KHOẢN</span>

                    <h1>Hồ sơ của tôi</h1>

                    <p>
                        Quản lý thông tin cá nhân và hồ sơ
                        khám bệnh của bạn và gia đình.
                    </p>

                </div>
            </section>

            <section className="patient-profile-container profile-content">

                {/* TÀI KHOẢN */}

                <div className="patient-account-summary">

                    <div className="account-summary-avatar">
                        <span className="material-symbols-outlined">
                            account_circle
                        </span>
                    </div>

                    <div>
                        <small>Tài khoản đăng nhập</small>

                        <strong>
                            {currentUser?.email || 'Chưa xác định'}
                        </strong>

                        <span>Bệnh nhân DT01 Clinic</span>
                    </div>

                </div>

                {/* THÔNG BÁO */}

                {error && (
                    <div className="profile-message error">
                        <span className="material-symbols-outlined">
                            error
                        </span>
                        {error}

                        <button onClick={() => setError('')}>
                            ×
                        </button>
                    </div>
                )}

                {notice && (
                    <div className="profile-message success">
                        <span className="material-symbols-outlined">
                            check_circle
                        </span>
                        {notice}

                        <button onClick={() => setNotice('')}>
                            ×
                        </button>
                    </div>
                )}

                {/* TABS */}

                <div className="patient-profile-tabs">

                    <button
                        type="button"
                        className={
                            activeTab === 'personal' ? 'active' : ''
                        }
                        onClick={() => {
                            setActiveTab('personal');
                            closeProfileForm();
                        }}
                    >
                        <span className="material-symbols-outlined">
                            person
                        </span>
                        Hồ sơ cá nhân
                    </button>

                    <button
                        type="button"
                        className={
                            activeTab === 'family' ? 'active' : ''
                        }
                        onClick={() => {
                            setActiveTab('family');
                            closeProfileForm();
                        }}
                    >
                        <span className="material-symbols-outlined">
                            family_restroom
                        </span>
                        Hồ sơ người thân
                    </button>

                    <button
                        type="button"
                        className={
                            activeTab === 'password' ? 'active' : ''
                        }
                        onClick={() => {
                            setActiveTab('password');
                            closeProfileForm();
                        }}
                    >
                        <span className="material-symbols-outlined">
                            lock
                        </span>
                        Đổi mật khẩu
                    </button>

                </div>

                {/* LOADING */}

                {loading ? (

                    <div className="profile-loading">
                        <span className="material-symbols-outlined">
                            progress_activity
                        </span>

                        Đang tải thông tin hồ sơ...
                    </div>

                ) : (

                    <>
                        {/* HỒ SƠ CÁ NHÂN */}

                        {activeTab === 'personal' && (

                            <div className="profile-tab-content">

                                <div className="profile-section-heading">
                                    <div>
                                        <h2>Thông tin cá nhân</h2>

                                        <p>
                                            Hồ sơ chính được sử dụng khi
                                            bạn đặt lịch khám cho bản thân.
                                        </p>
                                    </div>
                                </div>

                                {primaryProfile ? (

                                    <ProfileCard
                                        profile={primaryProfile}
                                        primary={true}
                                    />

                                ) : (

                                    <div className="profile-empty">
                                        <span className="material-symbols-outlined">
                                            person_add
                                        </span>

                                        <h3>Chưa có hồ sơ cá nhân</h3>

                                        <p>
                                            Hãy tạo hồ sơ cá nhân để bắt đầu
                                            sử dụng dịch vụ đặt lịch khám.
                                        </p>

                                        <button
                                            type="button"
                                            onClick={openCreateForm}
                                        >
                                            Tạo hồ sơ cá nhân
                                        </button>
                                    </div>

                                )}

                            </div>

                        )}

                        {/* HỒ SƠ NGƯỜI THÂN */}

                        {activeTab === 'family' && (

                            <div className="profile-tab-content">

                                <div className="profile-section-heading">

                                    <div>
                                        <h2>Hồ sơ người thân</h2>

                                        <p>
                                            Quản lý hồ sơ khám bệnh của các thành viên
                                            trong gia đình.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        className="add-profile-button"
                                        onClick={openCreateForm}
                                    >
                                        <span className="material-symbols-outlined">
                                            person_add
                                        </span>
                                        Thêm hồ sơ
                                    </button>

                                </div>

                                {!showProfileForm && familyProfiles.length === 0 ? (

                                    <div className="profile-empty">

                                        <span className="material-symbols-outlined">
                                            family_restroom
                                        </span>

                                        <h3>Chưa có hồ sơ người thân</h3>

                                        <p>
                                            Thêm hồ sơ bố mẹ, vợ chồng hoặc con cái
                                            để có thể đặt lịch khám cho họ.
                                        </p>

                                        <button
                                            type="button"
                                            onClick={openCreateForm}
                                        >
                                            Thêm hồ sơ người thân
                                        </button>

                                    </div>

                                ) : (

                                    <div className="family-profile-grid">
                                        {familyProfiles.map(profile => (
                                            <ProfileCard
                                                key={profile.id}
                                                profile={profile}
                                            />
                                        ))}
                                    </div>

                                )}

                            </div>

                        )}

                        {/* FORM THÊM / SỬA */}

                        {activeTab !== 'password' && showProfileForm && (

                            <section className="profile-edit-panel">

                                <div className="profile-section-heading">

                                    <div>
                                        <h2>
                                            {editingId
                                                ? 'Cập nhật hồ sơ'
                                                : profiles.length === 0
                                                    ? 'Tạo hồ sơ cá nhân'
                                                    : 'Thêm hồ sơ người thân'}
                                        </h2>

                                        <p>
                                            Nhập thông tin chính xác của người khám.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        className="profile-close-button"
                                        onClick={closeProfileForm}
                                    >
                                        ×
                                    </button>

                                </div>

                                <form
                                    className="profile-form"
                                    onSubmit={handleSaveProfile}
                                >

                                    <div className="profile-form-grid">

                                        <label>
                                            Họ và tên *

                                            <input
                                                type="text"
                                                value={profileForm.name}
                                                onChange={e =>
                                                    updateProfileField(
                                                        'name',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Nhập họ và tên"
                                                maxLength={255}
                                                required
                                            />
                                        </label>

                                        <label>
                                            Ngày sinh

                                            <input
                                                type="date"
                                                max={new Date().toLocaleDateString('en-CA')}
                                                value={profileForm.dateOfBirth}
                                                onChange={e =>
                                                    updateProfileField(
                                                        'dateOfBirth',
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        </label>

                                        <label>
                                            Giới tính

                                            <select
                                                value={profileForm.gender}
                                                onChange={e =>
                                                    updateProfileField(
                                                        'gender',
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="Nam">Nam</option>
                                                <option value="Nữ">Nữ</option>
                                                <option value="Khác">Khác</option>
                                            </select>
                                        </label>

                                        <label>
                                            Số điện thoại

                                            <input
                                                type="tel"
                                                value={profileForm.phone}
                                                onChange={e =>
                                                    updateProfileField(
                                                        'phone',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Nhập số điện thoại"
                                                maxLength={20}
                                            />
                                        </label>

                                        <label className="full-width">
                                            Địa chỉ

                                            <input
                                                type="text"
                                                value={profileForm.address}
                                                onChange={e =>
                                                    updateProfileField(
                                                        'address',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Nhập địa chỉ"
                                                maxLength={500}
                                            />
                                        </label>

                                    </div>

                                    <div className="profile-form-actions">

                                        <button
                                            type="button"
                                            className="profile-secondary-button"
                                            onClick={closeProfileForm}
                                        >
                                            Hủy
                                        </button>

                                        <button
                                            type="submit"
                                            className="profile-save-button"
                                            disabled={saving}
                                        >
                                            {saving
                                                ? 'Đang lưu...'
                                                : editingId
                                                    ? 'Cập nhật hồ sơ'
                                                    : 'Lưu hồ sơ'}
                                        </button>

                                    </div>

                                </form>

                            </section>

                        )}

                        {/* ĐỔI MẬT KHẨU */}

                        {activeTab === 'password' && (

                            <div className="profile-tab-content">

                                <div className="profile-section-heading">
                                    <div>
                                        <h2>Đổi mật khẩu</h2>

                                        <p>
                                            Sử dụng mật khẩu đủ mạnh để bảo vệ tài khoản.
                                        </p>
                                    </div>
                                </div>

                                <form
                                    className="password-form"
                                    onSubmit={handleChangePassword}
                                >

                                    <label>
                                        Mật khẩu hiện tại

                                        <input
                                            type="password"
                                            autoComplete="current-password"
                                            value={passwordForm.currentPassword}
                                            onChange={e =>
                                                updatePasswordField(
                                                    'currentPassword',
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />
                                    </label>

                                    <label>
                                        Mật khẩu mới

                                        <input
                                            type="password"
                                            autoComplete="new-password"
                                            minLength={8}
                                            value={passwordForm.newPassword}
                                            onChange={e =>
                                                updatePasswordField(
                                                    'newPassword',
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />
                                    </label>

                                    <label>
                                        Xác nhận mật khẩu mới

                                        <input
                                            type="password"
                                            autoComplete="new-password"
                                            value={passwordForm.confirmNewPassword}
                                            onChange={e =>
                                                updatePasswordField(
                                                    'confirmNewPassword',
                                                    e.target.value
                                                )
                                            }
                                            required
                                        />
                                    </label>

                                    <button
                                        type="submit"
                                        className="profile-save-button"
                                        disabled={savingPassword}
                                    >
                                        {savingPassword
                                            ? 'Đang cập nhật...'
                                            : 'Đổi mật khẩu'}
                                    </button>

                                </form>

                            </div>

                        )}

                    </>

                )}

            </section>

        </div>
    );
}
