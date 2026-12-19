
import { useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './Patients.css';

const EMPTY_FORM = {
    name: '',
    dateOfBirth: '',
    gender: '',
    phone: '',
    address: ''
};

export default function Patients() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [keyword, setKeyword] = useState('');

    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);

    const [showCreate, setShowCreate] = useState(false);
    const [creating, setCreating] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [createForm, setCreateForm] = useState({
        email: '',
        password: '',
        name: '',
        dateOfBirth: '',
        gender: '',
        phone: '',
        address: ''
    });
    const [accountOptions, setAccountOptions] = useState([]);
    const [lookupLoading, setLookupLoading] = useState(false);
    const [lookupError, setLookupError] = useState('');
    const [lookupDone, setLookupDone] = useState(false);
    const [selectedExistingAccount, setSelectedExistingAccount] = useState(null);

    const lookupRequest = useRef(0);

    const exactAccount = accountOptions.find(
        account =>
            account.email?.trim().toLowerCase() ===
            createForm.email.trim().toLowerCase()
    );

    const isValidEmail =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            createForm.email.trim()
        );

    const showPassword =
        isValidEmail &&
        lookupDone &&
        !lookupLoading &&
        !lookupError &&
        !exactAccount &&
        !selectedExistingAccount;


    // Lấy danh sách bệnh nhân từ Backend
    async function loadPatients() {
        setLoading(true);
        setError('');

        try {
            const result = await apiRequest('/api/admin/patients');

            const list = Array.isArray(result)
                ? result
                : Array.isArray(result?.content)
                    ? result.content
                    : [];

            setPatients(list);
            console.log('Dữ liệu bệnh nhân:', list);
            console.log('ID hồ sơ:', list[0]?.id);
            console.log('ID tài khoản:', list[0]?.userId);
        } catch (err) {
            setError(err.message || 'Không thể tải danh sách bệnh nhân.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadPatients();
    }, []);

    useEffect(() => {
        const keyword = createForm.email.trim();

        // Hủy kết quả tìm kiếm cũ
        if (!showCreate || keyword.length < 3) {
            lookupRequest.current++;

            setAccountOptions([]);
            setLookupLoading(false);
            setLookupError('');
            setLookupDone(false);

            return;
        }

        const requestId = ++lookupRequest.current;

        // Bắt đầu tìm kiếm
        setLookupLoading(true);
        setLookupError('');
        setLookupDone(false);
        setAccountOptions([]);

        const timer = setTimeout(async () => {
            try {
                const result = await apiRequest(
                    `/api/admin/patients/account-options?keyword=${encodeURIComponent(keyword)}`
                );

                if (!Array.isArray(result)) {
                    throw new Error(
                        'API không trả về danh sách tài khoản hợp lệ.'
                    );
                }

                if (requestId === lookupRequest.current) {
                    setAccountOptions(result);
                    setLookupDone(true);
                }

            } catch (err) {
                if (requestId === lookupRequest.current) {
                    setAccountOptions([]);
                    setLookupDone(false);
                    setLookupError(
                        err.message || 'Không thể kiểm tra email.'
                    );
                }

            } finally {
                if (requestId === lookupRequest.current) {
                    setLookupLoading(false);
                }
            }
        }, 400);

        return () => {
            clearTimeout(timer);
            lookupRequest.current++;
        };

    }, [showCreate, createForm.email]);

    // Tìm kiếm
    const filteredPatients = useMemo(() => {
        const search = keyword.trim().toLowerCase();

        return patients.filter((patient) => {
            return (
                !search ||
                (patient.name || '').toLowerCase().includes(search) ||
                (patient.email || '').toLowerCase().includes(search) ||
                (patient.phone || '').toLowerCase().includes(search)
            );
        });
    }, [patients, keyword]);

    // Mở form cập nhật
    function openEdit(patient) {
        if (patient.id == null) {
            setError('Không tìm thấy ID hồ sơ bệnh nhân.');
            return;
        }

        setEditing(patient);

        setForm({
            name: patient.name || '',
            dateOfBirth: patient.dateOfBirth || patient.date || '',
            gender: patient.gender || '',
            phone: patient.phone || '',
            address: patient.address || ''
        });

        setError('');
        setSuccess('');
    }

    function closeEdit() {
        setEditing(null);
        setForm(EMPTY_FORM);
    }

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    //thêm bệnh nhân mới
    function openCreateForm() {
        setCreateForm({
            email: '',
            password: '',
            name: '',
            dateOfBirth: '',
            gender: '',
            phone: '',
            address: ''
        });

        setError('');
        setSuccess('');
        setShowCreate(true);
    }

    function closeCreateForm() {
        setShowCreate(false);
        setSelectedExistingAccount(null);
        setAccountOptions([]);
    }

    function handleCreateChange(event) {
        const { name, value } = event.target;

        setCreateForm(previous => ({
            ...previous,
            [name]: value
        }));

        if (name === 'email') {
            setSelectedExistingAccount(null);
        }
    }

    async function handleCreatePatient(event) {
        event.preventDefault();

        setError('');
        setSuccess('');

        if (!isValidEmail) {
            setError('Vui lòng nhập email hợp lệ.');
            return;
        }

        if (exactAccount && !selectedExistingAccount) {
            if (exactAccount.role?.toUpperCase() !== 'PATIENT') {
                setError('Email này thuộc tài khoản không phải bệnh nhân.');
            } else {
                setError('Vui lòng chọn tài khoản bệnh nhân tìm thấy ở phía trên.');
            }

            return;
        }

        if (!selectedExistingAccount && createForm.password.length < 8) {
            setError('Mật khẩu tài khoản mới phải có ít nhất 8 ký tự.');
            return;
        }

        if (!createForm.name.trim()) {
            setError('Vui lòng nhập họ tên.');
            return;
        }

        if (!createForm.phone.trim()) {
            setError('Vui lòng nhập số điện thoại.');
            return;
        }

        setCreating(true);

        try {
            const payload = {
                ...createForm,
                email: selectedExistingAccount
                    ? selectedExistingAccount.email
                    : createForm.email.trim(),
                password: selectedExistingAccount
                    ? null
                    : createForm.password,
                name: createForm.name.trim(),
                phone: createForm.phone.trim(),
                dateOfBirth: createForm.dateOfBirth || null
            };

            const result = await apiRequest('/api/admin/patients', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            setShowCreate(false);

            setSuccess(
                result.message ||
                (result.accountCreated
                    ? 'Đã tạo tài khoản và hồ sơ bệnh nhân.'
                    : 'Đã lưu bệnh nhân vào tài khoản hiện có.')
            );

            await loadPatients();

        } catch (err) {
            setError(err.message || 'Không thể thêm bệnh nhân.');
        } finally {
            setCreating(false);
        }
    }


    async function handleDeletePatient(patient) {

    if (patient?.id == null) {
        setError('Không tìm thấy ID hồ sơ bệnh nhân.');
        return;
    }

    const confirmed = window.confirm(
        `Bạn có chắc chắn muốn xóa hồ sơ của ${patient.name}?\nTài khoản đăng nhập sẽ không bị xóa.`
    );

    if (!confirmed) return;

    setDeletingId(patient.id);
    setError('');
    setSuccess('');

    try {
        const result = await apiRequest(
            `/api/admin/patients/${patient.id}`,
            {
                method: 'DELETE'
            }
        );

        setSuccess(
            result?.message || 'Xóa hồ sơ bệnh nhân thành công.'
        );

        await loadPatients();

    } catch (err) {
        setError(err.message || 'Không thể xóa hồ sơ bệnh nhân.');
    } finally {
        setDeletingId(null);
    }
}

    // Gửi thông tin cập nhật lên Backend
    async function handleSubmit(event) {
        event.preventDefault();

        if (!form.name.trim()) {
            setError('Vui lòng nhập họ tên bệnh nhân.');
            return;
        }

        if (!form.phone.trim()) {
            setError('Vui lòng nhập số điện thoại.');
            return;
        }

        setSaving(true);
        setError('');

        try {
            if (editing?.id == null) {
                setError('Không tìm thấy ID hồ sơ bệnh nhân.');
                return;
            }

            await apiRequest(
                `/api/admin/patients/${editing.id}`,
                {
                    method: 'PUT',
                    body: JSON.stringify({
                        name: form.name,
                        date: form.dateOfBirth || null,
                        gender: form.gender,
                        phone: form.phone,
                        address: form.address
                    })
                }
            );

            closeEdit();
            setSuccess('Cập nhật hồ sơ bệnh nhân thành công.');

            await loadPatients();
        } catch (err) {
            setError(err.message || 'Cập nhật thất bại.');
        } finally {
            setSaving(false);
        }
    }

    function formatDate(date) {
        if (!date) return '--';

        const parts = String(date).split('-');

        if (parts.length === 3) {
            return `${parts[2]}/${parts[1]}/${parts[0]}`;
        }

        return date;
    }

    return (
        <div className="patients-page">

            <div className="patients-heading">
                <div>
                    <h1>Quản lý bệnh nhân</h1>
                    <p>Quản lý hồ sơ và thông tin bệnh nhân</p>
                </div>

                <div className="patients-heading-actions">

                    <button
                        className="patients-add-button"
                        onClick={openCreateForm}
                    >
                        + Thêm bệnh nhân
                    </button>
                </div>
            </div>

            {error && (
                <div className="patients-message error">
                    {error}
                </div>
            )}

            {success && (
                <div className="patients-message success">
                    {success}
                </div>
            )}

            {/* <div className="patients-stat">
                <div>
                    <span>Tổng hồ sơ</span>
                    <strong>{patients.length}</strong>
                </div>

                <div>
                    <span>Đang hiển thị</span>
                    <strong>{filteredPatients.length}</strong>
                </div>
            </div> */}

            <div className="patients-toolbar">
                <input
                    type="text"
                    placeholder="Tìm theo tên, email hoặc số điện thoại..."
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                />
            </div>

            <div className="patients-table-wrapper">
                <table className="patients-table">
                    <thead>
                        <tr>
                            <th>Họ tên</th>
                            <th>Tài khoản</th>
                            <th>Ngày sinh</th>
                            <th>Giới tính</th>
                            <th>Số điện thoại</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>


                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="patients-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : filteredPatients.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="patients-empty">
                                    Không tìm thấy bệnh nhân.
                                </td>
                            </tr>
                        ) : (
                            filteredPatients.map((patient) => (
                                <tr key={patient.id}>
                                    <td className="patient-name">
                                        {patient.name || '--'}
                                    </td>

                                    <td>
                                        {patient.email || '--'}
                                    </td>

                                    <td>
                                        {formatDate(
                                            patient.dateOfBirth || patient.date
                                        )}
                                    </td>

                                    <td>{patient.gender || '--'}</td>

                                    <td>{patient.phone || '--'}</td>

                                    <td>
                                        <button
                                            className="patient-edit-button"
                                            onClick={() => openEdit(patient)}
                                        >
                                            Sửa hồ sơ
                                        </button>

                                        <button
                                            className="patient-delete-button"
                                            onClick={() => handleDeletePatient(patient)}
                                            disabled={deletingId === patient.id}
                                        >
                                            {deletingId === patient.id
                                                ? 'Đang xóa...'
                                                : 'Xóa'}
                                        </button>
                                    </td>

                                </tr>
                            ))
                        )}
                    </tbody>

                </table>
            </div>

            {editing && (
                <div className="patient-modal-overlay">
                    <div className="patient-modal">

                        <div className="patient-modal-header">
                            <div>
                                <h2>Cập nhật bệnh nhân</h2>
                                <p>Mã hồ sơ: {editing.id}</p>
                            </div>

                            <button
                                type="button"
                                onClick={closeEdit}
                                className="patient-modal-close"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>

                            <label>Họ và tên</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />

                            <label>Email tài khoản</label>
                            <input
                                value={editing.email || ''}
                                disabled
                            />

                            <label>Ngày sinh</label>
                            <input
                                type="date"
                                name="dateOfBirth"
                                value={form.dateOfBirth}
                                onChange={handleChange}
                            />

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

                            <label>Số điện thoại</label>
                            <input
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                required
                            />

                            <label>Địa chỉ</label>
                            <textarea
                                name="address"
                                value={form.address}
                                onChange={handleChange}
                                rows="3"
                            />

                            <div className="patient-modal-actions">
                                <button
                                    type="button"
                                    className="patient-cancel"
                                    onClick={closeEdit}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="patient-save"
                                    disabled={saving}
                                >
                                    {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

            {showCreate && (
                <div className="patient-modal-overlay">
                    <div className="patient-modal">

                        <div className="patient-modal-header">
                            <div>
                                <h2>Thêm bệnh nhân</h2>
                                <p>
                                    Hệ thống tự kiểm tra tài khoản bằng email
                                </p>
                            </div>

                            <button
                                type="button"
                                className="patient-modal-close"
                                onClick={closeCreateForm}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleCreatePatient}>


                            <label>Email bệnh nhân *</label>

                            <input
                                type="email"
                                name="email"
                                value={createForm.email}
                                onChange={handleCreateChange}
                                placeholder="Nhập email để tìm tài khoản..."
                                autoComplete="off"
                                required
                            />

                            {lookupError && (
                                <p className="patient-account-error">
                                    Không thể kiểm tra email: {lookupError}
                                </p>
                            )}

                            {/* Hiển thị danh sách tài khoản tìm được */}
                            {accountOptions.length > 0 && !selectedExistingAccount && (
                                <div className="patient-account-options">

                                    <p className="patient-account-options-title">
                                        Tài khoản tìm thấy
                                    </p>

                                    {accountOptions.map(account => {
                                        const isPatient =
                                            account.role?.toUpperCase() === 'PATIENT';

                                        return (
                                            <button
                                                type="button"
                                                key={account.id}
                                                className="patient-account-option"
                                                disabled={!isPatient}
                                                onClick={() => {
                                                    setCreateForm(previous => ({
                                                        ...previous,
                                                        email: account.email,
                                                        password: ''
                                                    }));

                                                    if (isPatient) {
                                                        setSelectedExistingAccount(account);
                                                        setError('');
                                                    }
                                                }}
                                            >
                                                <div>
                                                    <strong>{account.email}</strong>

                                                    <small>
                                                        {isPatient
                                                            ? 'Tài khoản bệnh nhân'
                                                            : `Không thể chọn - Vai trò ${account.role}`}
                                                    </small>
                                                </div>

                                                <span>
                                                    {isPatient ? 'Chọn' : 'Không hợp lệ'}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Tài khoản đã chọn */}
                            {selectedExistingAccount && (
                                <div className="patient-selected-account">

                                    <div>
                                        <strong>{selectedExistingAccount.email}</strong>
                                        <p>
                                            Đã chọn tài khoản bệnh nhân có sẵn.
                                            Không cần tạo mật khẩu mới.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedExistingAccount(null);
                                            setCreateForm(previous => ({
                                                ...previous,
                                                email: '',
                                                password: ''
                                            }));
                                        }}
                                    >
                                        Đổi email
                                    </button>
                                </div>
                            )}

                            {/* Nếu email đã tồn tại nhưng thuộc vai trò khác */}
                            {exactAccount &&
                                exactAccount.role?.toUpperCase() !== 'PATIENT' && (
                                    <p className="patient-account-error">
                                        Email này đã được sử dụng bởi tài khoản
                                        {' '}{exactAccount.role}.
                                        Vui lòng nhập email khác.
                                    </p>
                                )}

                            {/* Nếu email không tồn tại thì mới hiện mật khẩu */}
                            {showPassword && (
                                <>
                                    {accountOptions.length === 0 && (
                                        <p className="patient-account-new">
                                            Bạn có thể tạo tài khoản mới.
                                        </p>
                                    )}

                                    <label>Mật khẩu ban đầu *</label>

                                    <input
                                        type="password"
                                        name="password"
                                        value={createForm.password}
                                        onChange={handleCreateChange}
                                        placeholder="Nhập mật khẩu, tối thiểu 8 ký tự"
                                        minLength="8"
                                        required
                                    />
                                </>
                            )}


                            <label>Họ và tên *</label>
                            <input
                                name="name"
                                value={createForm.name}
                                onChange={handleCreateChange}
                                placeholder="Nhập họ tên bệnh nhân"
                                required
                            />

                            <label>Ngày sinh</label>
                            <input
                                type="date"
                                name="dateOfBirth"
                                value={createForm.dateOfBirth}
                                onChange={handleCreateChange}
                            />

                            <label>Giới tính</label>
                            <select
                                name="gender"
                                value={createForm.gender}
                                onChange={handleCreateChange}
                            >
                                <option value="">Chọn giới tính</option>
                                <option value="Nam">Nam</option>
                                <option value="Nữ">Nữ</option>
                                <option value="Khác">Khác</option>
                            </select>

                            <label>Số điện thoại *</label>
                            <input
                                name="phone"
                                value={createForm.phone}
                                onChange={handleCreateChange}
                                placeholder="Nhập số điện thoại"
                                required
                            />

                            <label>Địa chỉ</label>
                            <textarea
                                name="address"
                                value={createForm.address}
                                onChange={handleCreateChange}
                                rows="3"
                                placeholder="Nhập địa chỉ"
                            />

                            <div className="patient-modal-actions">
                                <button
                                    type="button"
                                    className="patient-cancel"
                                    onClick={closeCreateForm}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="patient-save"
                                    disabled={creating}
                                >
                                    {creating ? 'Đang lưu...' : 'Thêm bệnh nhân'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}


        </div>
    );
}
