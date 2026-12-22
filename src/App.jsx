import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import TaskDetails from "./pages/TaskDetails";
import Employees from "./pages/Employees";
import Kanban from "./pages/Kanban";
import Calendar from "./pages/Calendar";
import Gantt from "./pages/Gantt";
import Notifications from "./pages/Notifications";
import Reports from "./pages/Reports";
import DashboardLayout from "./layouts/DashboardLayout";

function ProtectedRoute({ children }) {
    const { isAuthenticated } = useAuth();

    return isAuthenticated
        ? children
        : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
    const { isAuthenticated } = useAuth();

    return isAuthenticated
        ? <Navigate to="/dashboard" replace />
        : children;
}

function ManagerRoute({ children }) {
    const { isManager } = useAuth();

    return isManager
        ? children
        : <Navigate to="/dashboard" replace />;
}

function Placeholder({ title }) {
    return (
        <div>
            <h1>{title}</h1>
            <p style={{ marginTop: "15px", color: "#64748b" }}>
                This module is under development.
            </p>
        </div>
    );
}

export default function App() {
    return (
        <Routes>

            <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
            />

            <Route
                path="/login"
                element={
                    <PublicRoute>
                        <Login />
                    </PublicRoute>
                }
            />

            <Route
                path="/register"
                element={
                    <PublicRoute>
                        <Register />
                    </PublicRoute>
                }
            />

            <Route element={
                <ProtectedRoute>
                    <DashboardLayout />
                </ProtectedRoute>
            }>

                <Route path="/dashboard" element={<Dashboard />} />

                <Route path="/tasks" element={<Tasks />} />

                <Route path="/tasks/:id" element={<TaskDetails />} />

                <Route path="/kanban" element={<Kanban />} />

                <Route path="/calendar" element={<Calendar />} />

                <Route path="/gantt" element={<Gantt />} />

                <Route path="/notifications" element={<Notifications />} />

                <Route
                    path="/employees"
                    element={
                        <ManagerRoute>
                            <Employees />
                        </ManagerRoute>
                    }
                />

                <Route
                    path="/reports"
                    element={
                        <ManagerRoute>
                            <Reports />
                        </ManagerRoute>
                    }
                />

            </Route>

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>
    );
}