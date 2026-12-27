import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("bechedaw_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

export const getErrorMessage = (err: unknown, fallback = "Something went wrong") => {
  if (axios.isAxiosError(err)) return err.response?.data?.message || err.message || fallback;
  if (err instanceof Error) return err.message;
  return fallback;
};
