
import { apiRequest } from './apiClient';

// ==========================================
// HỒ SƠ BỆNH NHÂN
// ==========================================

// Lấy hồ sơ bản thân và người thân
export function getMyProfiles() {
    return apiRequest('/api/patient/profiles');
}

// Thêm hồ sơ người khám
export function createMyProfile(data) {
    return apiRequest('/api/patient/profiles', {
        method: 'POST',
        body: JSON.stringify(data)
    });
}
// Cập nhật hồ sơ
export function updateMyProfile(id, data) {
    return apiRequest(`/api/patient/profiles/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
}

// Xóa hồ sơ người thân
export function deleteMyProfile(id) {
    return apiRequest(`/api/patient/profiles/${id}`, {
        method: 'DELETE'
    });
}

// Đặt làm hồ sơ chính
export function setMyPrimaryProfile(id) {
    return apiRequest(`/api/patient/profiles/${id}/primary`, {
        method: 'PATCH'
    });
}

// ==========================================
// TÀI KHOẢN
// ==========================================

// Đổi mật khẩu
export function changePatientPassword(data) {
    return apiRequest('/api/patient/account/change-password', {
        method: 'PUT',
        body: JSON.stringify(data)
    });
}

// ==========================================
// ĐẶT LỊCH KHÁM
// ==========================================

export function createPatientBooking(data) {
    return apiRequest('/api/patient/appointments', {
        method: 'POST',
        body: JSON.stringify(data)
    });
}
