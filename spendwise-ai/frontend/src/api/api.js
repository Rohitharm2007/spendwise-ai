import axios from "axios";

// In the browser (localhost:5173), relative "/api" works via the Vite proxy.
// In the packaged Android app, there is no dev proxy or shared origin, so it
// needs the full backend URL, set in a .env file as VITE_API_URL.
const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : "/api";

const api = axios.create({
  baseURL,
});

// attach token automatically if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const signup = (data) => api.post("/auth/signup", data);
export const login = (data) => api.post("/auth/login", data);
export const forgotPassword = (data) => api.post("/auth/forgot-password", data);
export const resetPassword = (data) => api.post("/auth/reset-password", data);

export const addExpense = (data) => api.post("/expenses", data);
export const getExpenses = () => api.get("/expenses");
export const deleteExpense = (id) => api.delete(`/expenses/${id}`);
export const getToday = () => api.get("/expenses/today");
export const getWeek = () => api.get("/expenses/week");
export const getMonth = () => api.get("/expenses/month");

export const getSummary = () => api.get("/analytics/summary");
export const getAIInsights = () => api.get("/ai/insights");

export const setBudget = (data) => api.post("/budget", data);
export const getBudgetStatus = () => api.get("/budget/status");

export default api;
