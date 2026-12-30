import axios from "axios";
import { useAuthStore } from "../stores/useAuthStore";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api",
});

apiClient.interceptors.request.use((config) => {
  const { token } = useAuthStore.getState();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Un 401 significa que el token venció o no es válido: se vuelve al login.
apiClient.interceptors.response.use(undefined, (error) => {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    useAuthStore.getState().cerrarSesion();
  }
  return Promise.reject(error);
});

export default apiClient;
