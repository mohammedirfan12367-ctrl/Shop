import axios from "axios";

axios.defaults.baseURL = import.meta.env.VITE_API_URL || "/api";
axios.defaults.withCredentials = true;

export const createIdempotencyKey = () =>
    globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;

axios.interceptors.request.use((config) => {
    if (["post", "put", "patch", "delete"].includes(config.method?.toLowerCase())) {
        config.headers["Idempotency-Key"] =
            config.headers["Idempotency-Key"] ||
            createIdempotencyKey();
    }
    return config;
});

export default axios;
