import { NavLink, Outlet } from "react-router-dom";
import { Bell, Activity, UserCircle } from "lucide-react";

import "../styles/AdminLayout.css";

function AdminLayout() {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <h2>BloodBridge</h2>
          <p>Administration Panel</p>
        </div>

        <nav className="admin-sidebar-nav">
          <p className="admin-nav-label">MAIN MENU</p>

          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <span>▦</span>
            Dashboard
          </NavLink>

          <p className="admin-nav-label">MANAGEMENT</p>

          <NavLink
            to="/admin/hospitals"
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <span>▣</span> Hospital Verification
          </NavLink>

          <NavLink
            to="/admin/donors"
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <span>♙</span> Donor Management
          </NavLink>

          <NavLink
            to="/admin/hospital-management"
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <span>▤</span> Hospital Management
          </NavLink>

          <NavLink
            to="/admin/donations"
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <span>▤</span> Donation Monitoring
          </NavLink>

          <NavLink
            to="/admin/appeals"
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <span>⚖</span> Appeals & Reliability
          </NavLink>

          <NavLink to="/admin/notifications" className="admin-nav-link">
            <Bell size={19} />
            <span>Notifications</span>
          </NavLink>

          <NavLink
            to="/admin/activity-logs"
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <Activity size={18} />
            <span>Activity Logs</span>
          </NavLink>

          <NavLink
            to="/admin/profile"
            className={({ isActive }) =>
              isActive ? "admin-nav-link active" : "admin-nav-link"
            }
          >
            <UserCircle size={19} />
            <span>My Profile</span>
          </NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <p>BloodBridge © 2026</p>
          <span>Admin Portal</span>
        </div>
      </aside>

      <main className="admin-layout-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
