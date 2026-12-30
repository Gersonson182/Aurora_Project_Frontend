import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./Layout/Layout";
import PrivateRoute from "./PrivateRouter";
import Login from "./features/auth/Login";
import Register from "./features/auth/Register";
import CategoriaList from "./features/categorias/CategoriaList";
import EditarProduct from "./features/productos/EditarProduct";
import ProveedorList from "./features/proveedores/ProvedoorList";
import HistoricoPage from "./views/HistoricoPage";
import InsumoPage from "./views/InsumoPage";

const AppRouter = () => (
  <Router>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<PrivateRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/insumos/dieta" replace />} />
          <Route path="insumos/dieta" element={<InsumoPage />} />
          <Route path="insumos/productos" element={<InsumoPage />} />
          <Route path="insumos/productos/editar/:id" element={<EditarProduct />} />
          <Route path="historico/dieta" element={<HistoricoPage />} />
          <Route path="historico/producto" element={<HistoricoPage />} />
          <Route path="categorias" element={<CategoriaList />} />
          <Route path="proveedores" element={<ProveedorList />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Router>
);

export default AppRouter;
