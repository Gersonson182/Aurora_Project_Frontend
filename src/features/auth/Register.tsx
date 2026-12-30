import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { mensajeError } from "../../lib/errores";
import { useRegistro } from "./hooks";

const Register = () => {
  const [datos, setDatos] = useState({ rut: "", email: "", password: "" });
  const registro = useRegistro();

  const cambiar = (e: React.ChangeEvent<HTMLInputElement>) =>
    setDatos((previos) => ({ ...previos, [e.target.name]: e.target.value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    registro.mutate(datos);
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6">Registrarse</h2>
        <input type="text" name="rut" placeholder="RUT" required value={datos.rut} onChange={cambiar}
          className="w-full px-3 py-2 border rounded mb-4"
        />
        <input type="email" name="email" placeholder="Correo" required value={datos.email} onChange={cambiar}
          className="w-full px-3 py-2 border rounded mb-4"
        />
        <input type="password" name="password" placeholder="Contraseña" autoComplete="new-password" required
          value={datos.password} onChange={cambiar} className="w-full px-3 py-2 border rounded mb-4"
        />
        <button className="w-full bg-green-500 text-white py-2 rounded" disabled={registro.isPending}>
          {registro.isPending ? "Cargando..." : "Registrarse"}
        </button>
        {registro.isError && (
          <p className="text-red-500 mt-4">{mensajeError(registro.error, "Error al registrar usuario")}</p>
        )}
        {registro.isSuccess && (
          <p className="text-green-700 mt-4">Cuenta creada. Un administrador debe aprobarla.</p>
        )}
        <Link to="/login" className="block mt-4 text-sm text-blue-600">Volver al inicio de sesión</Link>
      </form>
    </div>
  );
};

export default Register;
