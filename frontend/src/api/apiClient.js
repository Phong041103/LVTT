
export const API_URL = (
    import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/$/, '');

// Chuyển đường dẫn ảnh thành URL đầy đủ
export function resolveMediaUrl(path) {
    if (!path) return '';

    if (/^https?:\/\//i.test(path)) {
        return path;
    }

    return `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
}




export async function apiRequest(path, options = {}) {

    // Cho phép API công khai không gửi JWT
    const {
        skipAuth = false,
        ...requestOptions
    } = options;

    const token = localStorage.getItem('lvtt_token');

    const isFormData =
        typeof FormData !== 'undefined' &&
        requestOptions.body instanceof FormData;

    const headers = {
        ...(isFormData ? {} : {
            'Content-Type': 'application/json'
        }),
        ...requestOptions.headers
    };

    if (isFormData) {
        delete headers['Content-Type'];
        delete headers['content-type'];
    }

    // Chỉ gửi JWT nếu API yêu cầu xác thực
    if (token && !skipAuth) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...requestOptions,
        headers
    });

    const rawData = await response.text();

    let data = null;

    if (rawData) {
        try {
            data = JSON.parse(rawData);
        } catch {
            data = rawData;
        }
    }

    if (!response.ok) {
        const errorMessage =
            typeof data === 'string'
                ? data
                : data?.detail ||
                data?.message ||
                data?.error ||
                `Không thể thực hiện yêu cầu (${response.status})`;

        throw new Error(errorMessage);
    }

    return data;
}
