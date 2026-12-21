import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/**
 * Axios instance for the TickIT backend.
 * Sends the JWT saved at sign-in and sends the user back to sign-in when it expires.
 */
export const http = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

const isAuthRoute = (url = '') =>
    url.includes("authentication/sign-in") || url.includes("authentication/sign-up");

http.interceptors.request.use((config) => {
    const token = localStorage.getItem("auth_token");
    if (token && !isAuthRoute(config.url)) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    // A single language: the backend rejects requests whose Accept-Language lists more than 10 locales
    config.headers['Accept-Language'] = localStorage.getItem('locale') || 'es';
    return config;
});

http.interceptors.response.use(
    (response) => response,
    (error) => {
        // Expired or invalid token: clear the session and go to sign-in
        if (error.response?.status === 401 && !isAuthRoute(error.config?.url)) {
            clearSession();
            if (!location.pathname.toLowerCase().startsWith('/signin')) {
                location.assign('/signIn');
            }
        }
        return Promise.reject(error);
    }
);

export const SESSION_KEYS = ['auth_token', 'user_id', 'company_id', 'company_role_id', 'user_role'];

export function clearSession() {
    SESSION_KEYS.forEach(k => localStorage.removeItem(k));
}

export function hasSession() {
    return !!localStorage.getItem('auth_token');
}
