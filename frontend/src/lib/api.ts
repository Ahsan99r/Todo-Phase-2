import axios from "axios";
import { authClient } from "./auth-client";

// Use relative path so it goes through Next.js Rewrites (which forwards cookies)
const api = axios.create({
  baseURL: "/api/backend", 
});

api.interceptors.request.use(async (config) => {
    // We rely on the browser sending the HttpOnly cookie 'better-auth.session_token'
    // via the Next.js Rewrite.
    // We don't need to manually attach Authorization header if using cookies.
    return config;
});

export default api;
