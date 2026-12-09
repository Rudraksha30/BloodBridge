import { useEffect, useState, useRef } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";

import { getUnreadCount } from "../services/notificationService";
import { useAuth } from "../context/AuthContext";

import {
  LayoutDashboard,
  UserRound,
  Mail,
  Droplet,
  ShieldCheck,
  Bell,
  LogOut,
  HeartPulse,
  Award,
  Sun,
  Moon,
} from "lucide-react";

import "../styles/DonorLayout.css";

function DonorLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const mainContentRef = useRef(null);

  const [unreadCount, setUnreadCount] = useState(0);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("bloodbridge-theme") || "light",
  );

  useEffect(() => {
    localStorage.setItem("bloodbridge-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((previousTheme) => (previousTheme === "light" ? "dark" : "light"));
  };

  // Reset scroll position whenever donor page changes
  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTo({
        top: 0,
        behavior: "instant",
      });
    }
  }, [location.pathname]);

  // Fetch unread notification count
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const count = await getUnreadCount();
        setUnreadCount(count);
      } catch (error) {
        console.error("Unable to fetch unread notifications:", error);
      }
    };

    fetchUnreadCount();
  }, [location.pathname]);

  const navigation = [
    {
      name: "Dashboard",
      path: "/donor/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "My Profile",
      path: "/donor/profile",
      icon: UserRound,
    },
    {
      name: "My Invitations",
      path: "/donor/invitations",
      icon: Mail,
    },
    {
      name: "Donation History",
      path: "/donor/donations",
      icon: Droplet,
    },
    {
      name: "Reliability",
      path: "/donor/reliability",
      icon: ShieldCheck,
    },
    {
      name: "Notifications",
      path: "/donor/notifications",
      icon: Bell,
    },
    {
      name: "Achievements & Certificates",
      path: "/donor/achievements",
      icon: Award,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="donor-layout" data-theme={theme}>
      <aside className="donor-sidebar">
        <div className="donor-sidebar-brand">
          <HeartPulse size={28} />
          <h2>BloodBridge</h2>
        </div>

        <p className="donor-sidebar-label">DONOR PORTAL</p>

        <nav className="donor-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  isActive ? "donor-nav-link active" : "donor-nav-link"
                }
              >
                <Icon size={19} />

                <span>{item.name}</span>

                {item.path === "/donor/notifications" && unreadCount > 0 && (
                  <span className="donor-notification-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <button
          type="button"
          className="donor-theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
          <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
        </button>

        <button className="donor-sidebar-logout" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="donor-main-content" ref={mainContentRef}>
        <Outlet />
      </main>
    </div>
  );
}

export default DonorLayout;
