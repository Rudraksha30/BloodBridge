import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  LayoutDashboard,
  LogOut,
  HeartPulse,
  UserRound,
  FilePlus,
  ClipboardList,
  Sun,
  Moon,
} from "lucide-react";

import "../styles/HospitalLayout.css";

function HospitalLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const mainContentRef = useRef(null);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("bloodbridge-theme") || "light",
  );

  useEffect(() => {
    localStorage.setItem("bloodbridge-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((previousTheme) => (previousTheme === "light" ? "dark" : "light"));
  };

  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTo({
        top: 0,
        behavior: "instant",
      });
    }
  }, [location.pathname]);

  const navigation = [
    {
      name: "Dashboard",
      path: "/hospital/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Hospital Profile",
      path: "/hospital/profile",
      icon: UserRound,
    },
    {
      name: "Create Blood Request",
      path: "/hospital/create-request",
      icon: FilePlus,
    },
    {
      name: "My Blood Requests",
      path: "/hospital/requests",
      icon: ClipboardList,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="hospital-layout" data-theme={theme}>
      <aside className="hospital-sidebar">
        <div className="hospital-sidebar-brand">
          <HeartPulse size={28} />
          <h2>BloodBridge</h2>
        </div>

        <p className="hospital-sidebar-label">HOSPITAL PORTAL</p>

        <nav className="hospital-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  isActive ? "hospital-nav-link active" : "hospital-nav-link"
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <button
          type="button"
          className="hospital-theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
          <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
        </button>

        <button className="hospital-sidebar-logout" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="hospital-main-content" ref={mainContentRef}>
        <Outlet />
      </main>
    </div>
  );
}

export default HospitalLayout;
