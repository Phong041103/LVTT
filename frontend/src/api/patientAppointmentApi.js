
import { apiRequest } from './apiClient';

// Lấy tất cả lịch hẹn
export function getPatientAppointments() {
    return apiRequest('/api/patient/appointments');
}


// Hủy lịch
export function cancelPatientAppointment(id) {
    return apiRequest(
        `/api/patient/appointments/${id}/cancel`,
        {
            method: 'PATCH'
        }
    );
}

// Lấy các khung giờ có thể đổi
export function getPatientAvailableSlots(id) {
    return apiRequest(
        `/api/patient/appointments/${id}/available-slots`
    );
}

// Đổi lịch
export function reschedulePatientAppointment(id, slotId) {
    return apiRequest(
        `/api/patient/appointments/${id}/reschedule`,
        {
            method: 'PATCH',
            body: JSON.stringify({ slotId })
        }
    );
}
