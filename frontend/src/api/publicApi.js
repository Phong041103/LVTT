
import { apiRequest } from './apiClient';

// Chuyên khoa công khai
export function getPublicSpecialties() {
    return apiRequest('/api/public/specialties', {
        skipAuth: true
    });
}

// Danh sách bác sĩ công khai
export function getPublicDoctors({
    specialtyId,
    keyword
} = {}) {

    const params = new URLSearchParams();

    if (specialtyId) {
        params.set('specialtyId', String(specialtyId));
    }

    if (keyword?.trim()) {
        params.set('keyword', keyword.trim());
    }

    const query = params.toString();

    return apiRequest(
        `/api/public/doctors${query ? `?${query}` : ''}`,
        {
            skipAuth: true
        }
    );
}

// Khung giờ khám công khai
export function getPublicDoctorSlots(doctorId, date) {

    const params = new URLSearchParams();

    if (date) {
        params.set('date', date);
    }

    return apiRequest(
        `/api/public/doctors/${doctorId}/slots?${params.toString()}`,
        {
            skipAuth: true
        }
    );
}

// ĐÁNH GIÁ CÔNG KHAI CỦA BÁC SĨ
export function getPublicDoctorReviews(doctorId) {

    return apiRequest(
        `/api/public/doctors/${doctorId}/reviews`,
        {
            skipAuth: true
        }
    );

}
