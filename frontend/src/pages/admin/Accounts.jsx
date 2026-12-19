
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './Accounts.css';

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem('lvtt_user') || 'null');
    } catch {
        return null;
    }
}

function normalize(value) {
    return String(value || '').toLowerCase();
}

function roleLabel(role) {
    switch (normalize(role)) {
        case 'admin':
            return 'Quản trị viên';
        case 'doctor':
            return 'Bác sĩ';
        case 'patient':
            return 'Bệnh nhân';
        default:
            return role || 'Chưa xác định';
    }
}

function statusLabel(status) {
    switch (normalize(status)) {
        case 'active':
            return 'Đang hoạt động';
        case 'inactive':
            return 'Ngừng hoạt động';
        case 'locked':
            return 'Đã khóa';
        default:
            return status || 'Chưa xác định';
    }
}

export default function Accounts() {
    const [accounts, setAccounts] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    const [loading, setLoading] = useState(true);
    const [savingId, setSavingId] = useState(null);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const currentUser = getCurrentUser();

    // Lấy danh sách tài khoản
    async function loadAccounts() {
        setLoading(true);
        setError('');

        try {
            const result = await apiRequest('/api/admin/users');

            const list = Array.isArray(result)
                ? result
                : Array.isArray(result?.content)
                    ? result.content
                    : [];

            setAccounts(list);
        } catch (err) {
            setError(err.message || 'Không thể tải danh sách tài khoản.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadAccounts();
    }, []);

    // Tìm kiếm và lọc tài khoản
    const filteredAccounts = useMemo(() => {
        const search = keyword.trim().toLowerCase();

        return accounts.filter((account) => {
            const matchesKeyword =
                !search ||
                normalize(account.email).includes(search);

            const matchesRole =
                roleFilter === 'all' ||
                normalize(account.role) === roleFilter;

            const matchesStatus =
                statusFilter === 'all' ||
                normalize(account.status) === statusFilter;

            return matchesKeyword && matchesRole && matchesStatus;
        });
    }, [accounts, keyword, roleFilter, statusFilter]);

    // Khóa hoặc kích hoạt tài khoản
    async function changeStatus(account) {
        const currentStatus = normalize(account.status);

        const nextStatus =
            currentStatus === 'active' ? 'locked' : 'active';

        // Không cho người dùng tự khóa tài khoản hiện tại
        if (
            Number(account.id) === Number(currentUser?.id) &&
            nextStatus === 'locked'
        ) {
            setError('Bạn không thể tự khóa tài khoản đang đăng nhập.');
            return;
        }

        const actionText =
            nextStatus === 'locked' ? 'khóa' : 'kích hoạt lại';

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn ${actionText} tài khoản ${account.email}?`
        );

        if (!confirmed) return;

        setSavingId(account.id);
        setError('');
        setSuccess('');

        try {
            await apiRequest(
                `/api/admin/users/${account.id}/status`,
                {
                    method: 'PATCH',
                    body: JSON.stringify({
                        status: nextStatus
                    })
                }
            );

            setSuccess(
                `Đã ${nextStatus === 'locked' ? 'khóa' : 'kích hoạt'} tài khoản ${account.email}.`
            );

            await loadAccounts();

        } catch (err) {
            setError(err.message || 'Không thể cập nhật trạng thái tài khoản.');
        } finally {
            setSavingId(null);
        }
    }

    const totalActive = accounts.filter(
        (item) => normalize(item.status) === 'active'
    ).length;

    const totalLocked = accounts.filter(
        (item) => normalize(item.status) === 'locked'
    ).length;

    return (
        <div className="accounts-page">

            <div className="accounts-heading">
                <div>
                    <h1>Quản lý tài khoản</h1>
                    <p>Quản lý quyền truy cập và trạng thái tài khoản hệ thống</p>
                </div>

            </div>

            {error && (
                <div className="account-message error">
                    {error}
                </div>
            )}

            {success && (
                <div className="account-message success">
                    {success}
                </div>
            )}

            <div className="account-summary">
                <div>
                    <span>Tổng tài khoản</span>
                    <strong>{accounts.length}</strong>
                </div>

                <div>
                    <span>Đang hoạt động</span>
                    <strong>{totalActive}</strong>
                </div>

                <div>
                    <span>Đã khóa</span>
                    <strong>{totalLocked}</strong>
                </div>
            </div>

            <div className="account-filters">

                <input
                    type="text"
                    placeholder="Tìm kiếm theo email..."
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                />

                <select
                    value={roleFilter}
                    onChange={(event) => setRoleFilter(event.target.value)}
                >
                    <option value="all">Tất cả vai trò</option>
                    <option value="admin">Admin</option>
                    <option value="doctor">Bác sĩ</option>
                    <option value="patient">Bệnh nhân</option>
                </select>

                <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="active">Đang hoạt động</option>
                    <option value="inactive">Ngừng hoạt động</option>
                    <option value="locked">Đã khóa</option>
                </select>

            </div>

            <div className="account-table-wrapper">
                <table className="account-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Email đăng nhập</th>
                            <th>Vai trò</th>
                            <th>Trạng thái</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="5" className="account-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : filteredAccounts.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="account-empty">
                                    Không tìm thấy tài khoản.
                                </td>
                            </tr>
                        ) : (
                            filteredAccounts.map((account) => {
                                const isCurrentUser =
                                    Number(account.id) === Number(currentUser?.id);

                                const isLocked =
                                    normalize(account.status) === 'locked';

                                const isSaving =
                                    savingId === account.id;

                                return (
                                    <tr key={account.id}>
                                        <td>{account.id}</td>

                                        <td className="account-email">
                                            {account.email || '--'}

                                            {isCurrentUser && (
                                                <span className="current-account-label">
                                                    Tài khoản hiện tại
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            <span className={`account-role ${normalize(account.role)}`}>
                                                {roleLabel(account.role)}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`account-status ${normalize(account.status)}`}>
                                                {statusLabel(account.status)}
                                            </span>
                                        </td>

                                        <td>
                                            {isCurrentUser ? (
                                                <span className="account-current-note">
                                                    Đang đăng nhập
                                                </span>
                                            ) : (
                                                <button
                                                    className={
                                                        isLocked
                                                            ? 'account-action activate'
                                                            : 'account-action lock'
                                                    }
                                                    onClick={() => changeStatus(account)}
                                                    disabled={isSaving}
                                                >
                                                    {isSaving
                                                        ? 'Đang xử lý...'
                                                        : isLocked
                                                            ? 'Mở khóa'
                                                            : 'Khóa tài khoản'}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            <p className="account-result-count">
                Đang hiển thị {filteredAccounts.length} / {accounts.length} tài khoản
            </p>

        </div>
    );
}
