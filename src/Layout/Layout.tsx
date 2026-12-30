import { Outlet } from "react-router-dom";
import { Header } from "../components/Header";
import { Sidebar } from "../components/Sidebar";

export const Layout = () => (
  <div className="flex h-screen">
    <Sidebar />
    <div className="flex flex-col flex-1">
      <Header />
      <main className="p-6 bg-gray-100 flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  </div>
);
