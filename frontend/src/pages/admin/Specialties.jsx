
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './Specialties.css';

const EMPTY_FORM = {
    name: '',
    description: ''
};

export default function Specialties() {
    const [specialties, setSpecialties] = useState([]);
    const [keyword, setKeyword] = useState('');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editingSpecialty, setEditingSpecialty] = useState(null);

    // Tải danh sách chuyên khoa
    async function loadSpecialties() {
        setLoading(true);
        setError('');

        try {
            const result = await apiRequest('/api/admin/specialties');

            const list = Array.isArray(result)
                ? result
                : Array.isArray(result?.content)
                    ? result.content
                    : [];

            setSpecialties(list);
        } catch (err) {
            setError(err.message || 'Không thể tải danh sách chuyên khoa.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadSpecialties();
    }, []);

    // Tìm kiếm chuyên khoa theo tên hoặc mô tả
    const filteredSpecialties = useMemo(() => {
        const search = keyword.trim().toLowerCase();

        if (!search) return specialties;

        return specialties.filter((item) =>
            (item.name || '').toLowerCase().includes(search) ||
            (item.description || '').toLowerCase().includes(search)
        );
    }, [specialties, keyword]);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    function openForm() {
        setEditingSpecialty(null);
        setForm(EMPTY_FORM);
        setError('');
        setSuccess('');
        setShowForm(true);
    }

    function openEditForm(specialty) {
        setEditingSpecialty(specialty);

        setForm({
            name: specialty.name || '',
            description: specialty.description || ''
        });

        setError('');
        setSuccess('');
        setShowForm(true);
    }

    function closeForm() {
        setShowForm(false);
        setEditingSpecialty(null);
        setForm(EMPTY_FORM);
    }

    // Thêm chuyên khoa
    async function handleSubmit(event) {
        event.preventDefault();

        setError('');
        setSuccess('');

        const name = form.name.trim();
        const description = form.description.trim();

        const isEditing = Boolean(editingSpecialty);

        if (!name) {
            setError('Vui lòng nhập tên chuyên khoa.');
            return;
        }

        const payload = {
            name,
            description
        };

        setSaving(true);

        try {
            if (isEditing) {
                await apiRequest(
                    `/api/admin/specialties/${editingSpecialty.id}`,
                    {
                        method: 'PUT',
                        body: JSON.stringify(payload)
                    }
                );

                setSuccess('Cập nhật chuyên khoa thành công.');
            } else {
                await apiRequest('/api/admin/specialties', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });

                setSuccess('Thêm chuyên khoa thành công.');
            }

            closeForm();
            await loadSpecialties();

        } catch (err) {
            setError(
                err.message ||
                (isEditing
                    ? 'Không thể cập nhật chuyên khoa.'
                    : 'Không thể thêm chuyên khoa.')
            );
        } finally {
            setSaving(false);
        }
    }

    // Xóa chuyên khoa
    async function handleDeleteSpecialty(item) {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa chuyên khoa "${item.name}" không?`
        );

        if (!confirmed) return;

        setError('');
        setSuccess('');

        try {
            await apiRequest(`/api/admin/specialties/${item.id}`, {
                method: 'DELETE'
            });

            setSuccess(
                `Đã xóa chuyên khoa "${item.name}" thành công.`
            );

            await loadSpecialties();

        } catch (err) {
            setError(
                err.message || "Không thể xóa chuyên khoa."
            );
        }
    }

    return (
        <div className="specialties-page">

            <div className="specialties-heading">
                <div>
                    <h1>Quản lý chuyên khoa</h1>
                    <p>Danh sách các chuyên khoa của phòng khám</p>
                </div>

                <button
                    className="specialty-add-button"
                    onClick={openForm}
                >
                    + Thêm chuyên khoa
                </button>
            </div>

            {error && (
                <div className="specialty-message error">
                    {error}
                </div>
            )}

            {success && (
                <div className="specialty-message success">
                    {success}
                </div>
            )}

            <div className="specialty-summary">
                <div>
                    <span>Tổng số chuyên khoa</span>
                    <strong>{specialties.length}</strong>
                </div>

                <div>
                    <span>Kết quả tìm kiếm</span>
                    <strong>{filteredSpecialties.length}</strong>
                </div>
            </div>

            <div className="specialty-toolbar">
                <input
                    type="text"
                    placeholder="Tìm kiếm theo tên hoặc mô tả chuyên khoa..."
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                />
            </div>

            <div className="specialty-table-wrapper">
                <table className="specialty-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Tên chuyên khoa</th>
                            <th>Mô tả</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="3" className="specialty-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : filteredSpecialties.length === 0 ? (
                            <tr>
                                <td colSpan="3" className="specialty-empty">
                                    Không tìm thấy chuyên khoa.
                                </td>
                            </tr>
                        ) : (
                            filteredSpecialties.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.id}</td>

                                    <td className="specialty-name">
                                        {item.name}
                                    </td>

                                    <td>
                                        {item.description || 'Chưa có mô tả'}
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            className="specialty-edit-button"
                                            onClick={() => openEditForm(item)}
                                        >
                                            Sửa
                                        </button>
                                        <button
                                            type="button"
                                            className="specialty-delete-button"
                                            onClick={() => handleDeleteSpecialty(item)}
                                        >
                                            Xóa
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showForm && (
                <div className="specialty-modal-overlay">
                    <div className="specialty-modal">

                        <div className="specialty-modal-header">
                            <div>
                                <h2>
                                    {editingSpecialty
                                        ? 'Cập nhật chuyên khoa'
                                        : 'Thêm chuyên khoa'}
                                </h2>

                                <p>
                                    {editingSpecialty
                                        ? `Mã chuyên khoa: ${editingSpecialty.id}`
                                        : 'Nhập thông tin chuyên khoa mới'}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="specialty-close-button"
                                onClick={closeForm}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <label>Tên chuyên khoa *</label>

                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Ví dụ: Tim mạch"
                                maxLength="255"
                                required
                            />

                            <label>Mô tả</label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Mô tả về chuyên khoa..."
                                rows="4"
                            />

                            <div className="specialty-modal-actions">
                                <button
                                    type="button"
                                    className="specialty-cancel-button"
                                    onClick={closeForm}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="specialty-save-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Đang lưu...'
                                        : editingSpecialty
                                            ? 'Lưu thay đổi'
                                            : 'Thêm chuyên khoa'}
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}
