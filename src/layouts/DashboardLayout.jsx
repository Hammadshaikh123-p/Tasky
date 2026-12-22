import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
    LayoutDashboard,
    ListTodo,
    Columns3,
    CalendarDays,
    ChartGantt,
    Users,
    BarChart3,
    Bell,
    LogOut,
    Menu,
    X,
    CheckSquare
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./DashboardLayout.css";

export default function DashboardLayout() {
    const { user, logout, isManager } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const links = [
        { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { name: "Tasks", path: "/tasks", icon: ListTodo },
        { name: "Kanban Board", path: "/kanban", icon: Columns3 },
        { name: "Calendar", path: "/calendar", icon: CalendarDays },
        { name: "Gantt Chart", path: "/gantt", icon: ChartGantt },
        ...(isManager ? [
            { name: "Employees", path: "/employees", icon: Users },
            { name: "Reports", path: "/reports", icon: BarChart3 }
        ] : []),
        { name: "Notifications", path: "/notifications", icon: Bell }
    ];

    return (
        <div className="dashboard-layout">

            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>

                <div className="sidebar-logo">
                    <CheckSquare size={28} />
                    <span>Tasky.</span>

                    <button
                        className="mobile-close"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close menu"
                    >
                        <X size={22} />
                    </button>
                </div>

                <div className="workspace-label">
                    WORKSPACE
                </div>

                <nav className="sidebar-nav">
                    {links.map(({ name, path, icon: Icon }) => (
                        <NavLink
                            key={path}
                            to={path}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? "active" : ""}`
                            }
                        >
                            <Icon size={20} />
                            <span>{name}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <button
                        className="logout-button"
                        onClick={logout}
                    >
                        <LogOut size={20} />
                        Logout
                    </button>
                </div>

            </aside>

            <div className="dashboard-main">

                <header className="dashboard-header">

                    <button
                        className="menu-button"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open menu"
                    >
                        <Menu size={24} />
                    </button>

                    <div className="header-title">
                        <h3>Workspace</h3>
                        <small>Manage your daily work</small>
                    </div>

                    <div className="header-actions">

                        <NavLink
                            to="/notifications"
                            className="notification-button"
                            aria-label="Notifications"
                        >
                            <Bell size={22} />
                        </NavLink>

                        <div className="user-profile">
                            <div className="user-avatar">
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>

                            <div className="user-details">
                                <strong>{user?.name}</strong>
                                <small>{user?.role}</small>
                            </div>
                        </div>

                    </div>
                </header>

                <main className="dashboard-content">
                    <Outlet />
                </main>

            </div>
        </div>
    );
}