import { FormEvent, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { mensajeError } from "../../lib/errores";
import { useAuthStore } from "../../stores/useAuthStore";
import { useLogin } from "./hooks";

const formatRut = (rut: string) => {
  const limpio = rut.replace(/[^0-9kK]/g, "").toUpperCase();
  if (limpio.length < 2) return limpio;
  const cuerpo = limpio.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${cuerpo}-${limpio.slice(-1)}`;
};

const Login = () => {
  const token = useAuthStore((state) => state.token);
  const [rut, setRut] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();

  if (token) return <Navigate to="/insumos/dieta" replace />;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    login.mutate({ rut, password });
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6">Iniciar Sesión</h2>
        <input
          type="text"
          placeholder="RUT"
          autoComplete="username"
          required
          value={rut}
          onChange={(e) => setRut(formatRut(e.target.value))}
          className="w-full px-3 py-2 border rounded mb-4"
        />
        <input
          type="password"
          placeholder="Contraseña"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 border rounded mb-4"
        />
        <button className="w-full bg-blue-500 text-white py-2 rounded" disabled={login.isPending}>
          {login.isPending ? "Cargando..." : "Ingresar"}
        </button>
        {login.isError && (
          <p className="text-red-500 mt-4">{mensajeError(login.error, "Error al iniciar sesión")}</p>
        )}
        <Link to="/register" className="block mt-4 text-sm text-blue-600">
          Crear una cuenta
        </Link>
      </form>
    </div>
  );
};

export default Login;
