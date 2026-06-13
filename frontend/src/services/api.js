import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;

export const auth = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  me: () => api.get("/auth/me"),
};

export const notes = {
  upload: (formData) => api.post("/notes/upload", formData),
  getAll: () => api.get("/notes"),
  get: (id) => api.get(`/notes/${id}`),
  delete: (id) => api.delete(`/notes/${id}`),
};

export const quiz = {
  generate: (data) => api.post("/quiz/generate", data),
  getAll: () => api.get("/quiz"),
  get: (id) => api.get(`/quiz/${id}`),
  submit: (id, data) => api.post(`/quiz/${id}/submit`, data),
  getAttempts: (id) => api.get(`/quiz/${id}/attempts`),
  flashcards: (data) => api.post("/quiz/flashcards/generate", data),
};

export const progress = {
  dashboard: () => api.get("/progress/dashboard"),
  learningPath: () => api.get("/progress/learning-path"),
  updateLearningPath: (data) => api.put("/progress/learning-path", data),
};

export const chat = {
  send: (data) => api.post("/chat/message", data),
  history: () => api.get("/chat/history"),
  search: (q) => api.get(`/chat/search?q=${q}`),
};
