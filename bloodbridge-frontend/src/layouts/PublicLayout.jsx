import { Outlet } from "react-router-dom";
import PublicNavbar from "../components/common/PublicNavbar";
import PublicFooter from "../components/common/PublicFooter";

function PublicLayout() {
  return (
    <div className="public-layout">
      <PublicNavbar />

      <main className="public-content">
        <Outlet />
      </main>

      <PublicFooter />
    </div>
  );
}

export default PublicLayout;