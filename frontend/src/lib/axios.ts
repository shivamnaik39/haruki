import axios from "axios";

// Use the backend host during development (vite dev server) and relative /api in production
const baseURL = import.meta.env.DEV ? "http://localhost:8000/api" : "/api";

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
