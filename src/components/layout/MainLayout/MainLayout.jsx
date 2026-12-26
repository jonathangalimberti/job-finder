import { Outlet } from "react-router-dom";
import Header from "../Header/Header";
import Sidebar from "../Sidebar/Sidebar";
import "./MainLayout.css";

function MainLayout() {
  return (
    <>
      <Header />

      <div className="main-layout">
        <Sidebar />

        <main className="main-layout__content">
          <Outlet />
        </main>
      </div>
    </>
  );
}

export default MainLayout;
