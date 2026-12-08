import axios from "axios";
import { getToken } from "../auth/client";
import { apiUrl } from "../config";

// API client: attaches the signed-in user's Neon Auth token to every request.
const api = axios.create({ baseURL: `${apiUrl}/api` });
api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const errMsg = (err, fallback) => err.response?.data?.message || fallback;
export default api;
